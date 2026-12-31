---
title: "Design a Distributed Rate Limiter"
description: "Shield APIs from abuse, scrapers, and cascading outages with Token Bucket, Leaky Bucket, Sliding Window Counter, atomic Redis Lua scripts, and multi-region strategies."
chapter: "10"
part: "Blueprints"
track: "blueprints"
category: "Case Studies"
level: "Intermediate"
readTime: "16 min"
diagram: "rate-limiter"
badge: "NEW"
isNew: true
popular: true
order: 10
---

A rate limiter caps how many requests a client, API key, user ID, or IP can send inside a time window. It prevents abusive scraping, stops runaway client retry loops from knocking down your databases, controls third-party/cloud bills, and enforces fair multi-tenant SaaS tiers.

## 1. Requirements & Scope

- **Functional:**
  - Enforce configurable limits per `user_id`, `api_key`, `ip`, or endpoint route (e.g., `POST /login` = `5 req/min`, `GET /items` = `100 req/sec`).
  - Return **`HTTP 429 Too Many Requests`** with standard headers:
    - `X-RateLimit-Limit: 100`
    - `X-RateLimit-Remaining: 0`
    - `Retry-After: 12`
- **Non-Functional:**
  - Ultra-low latency overhead: **`< 2–5 ms` at p99**.
  - Minimal RAM footprint per tracked key (must comfortably hold `10M+` active keys).
  - **High availability & fail-open:** If the rate-limiter Redis cluster goes down, **fail open** (log loudly + allow traffic with coarse local safety limits) rather than locking out 100% of paying users!
  - *Exception:* Auth/OTP/payment abuse endpoints may **fail closed** or fall back to strict per-IP in-memory limits.

## 2. Back-of-the-Envelope Sizing

Suppose **`10M` active API keys/IPs** send **`100,000` peak RPS** globally:
- State per key in Redis hash (`tokens` + `timestamp` + key overhead): **`~120 bytes`**.
- Total RAM: `10M × 120 B ≈ 1.2 GB` (comfortably fits on a single replicated shard — shard across 3–6 Redis nodes only for **CPU/QPS headroom**, not RAM!).
- With `TTL = 1 hour` on idle keys, memory stays strictly bounded automatically.

## 3. Five Rate-Limiting Algorithms Compared

| Algorithm | Burst Friendly? | Memory / Key | Boundary Spike? | Accuracy | Best For |
| --- | --- | --- | --- | --- | --- |
| **Token Bucket** | **Yes** (up to bucket capacity) | Tiny (2 numbers) | None | High | Public REST APIs (Stripe, AWS, GitHub) |
| **Leaky Bucket** | No (smooth fixed outflow rate) | Tiny (queue/counter) | None | High | Protecting brittle downstream payment/legacy queues |
| **Fixed Window Counter** | Yes | Smallest (1 integer) | **Up to `2×` spike** at window edge | Medium | Simple coarse internal quotas |
| **Sliding Window Log** | Exact | **High** (stores every timestamp) | None | Exact | Strict low-QPS security rules (`5 logins/min`) |
| **Sliding Window Counter** | Balanced | Tiny (2 integers) | Minimal (~0.1% edge error) | ~99.9% | High-QPS distributed API gateways |

**Decision:** Pick **Token Bucket** when legitimate users arrive in short natural bursts (loading a page triggers 12 parallel API calls); pick **Sliding Window Counter** for strict average quotas per minute/hour.

### How Sliding Window Counter Works (With Numbers)

Limit = **`100 req/min`**. Current time = `12:01:15` (25% into the new minute).
- Previous window (`12:00–12:01`) count = `80`
- Current window (`12:01–12:02`) count = `30`
- Estimated rolling 60-second count = `80 × (1 - 0.25) + 30 = 60 + 30 = 90 < 100` → **Allow!**

## 4. High-Level Architecture

```text title="diagram:rate-limiter"
  [Client] ──▶ [API Gateway / Rate Limit Middleware] ──(allowed)──▶ [Upstream Services]
                         │  ▲
               atomic Lua│  │ remaining tokens
                         ▼  │
                   [Redis Cluster]   ◀── [Rule Config Service]
```

1. **Place enforcement at the API Gateway** (Envoy/NGINX/Kong middleware) so rejected `429` requests never allocate backend threads, DB connections, or billing tokens.
2. **Keep rules cached locally** inside gateway RAM, refreshed every `10–30s` from a config service (so reading rules never adds a second network hop).
3. **Shard Redis Cluster** by `hash(rate_limit_key)` so hot tenants never bottleneck a single shard.

## 5. Deep Dive: Eliminating Race Conditions with Atomic Lua

If two gateway replicas simultaneously execute `GET key` (both see `tokens = 1`) and then both run `SET key 0`, **both requests pass** — classic read-modify-write race!

Running the entire refill-check-decrement **inside one Redis Lua script** executes atomically on Redis's single main thread with **1 single network round trip**:

```lua title="token_bucket.lua"
-- KEYS[1] = rate limit key, ARGV[1] = capacity, ARGV[2] = refill_per_sec, ARGV[3] = now_sec
local capacity   = tonumber(ARGV[1])
local rate       = tonumber(ARGV[2])
local now        = tonumber(ARGV[3])

local bucket     = redis.call('HMGET', KEYS[1], 'tokens', 'ts')
local tokens     = tonumber(bucket[1]) or capacity
local last_ts    = tonumber(bucket[2]) or now

local elapsed    = math.max(0, now - last_ts)
tokens           = math.min(capacity, tokens + elapsed * rate)

if tokens >= 1 then
  tokens = tokens - 1
  redis.call('HMSET', KEYS[1], 'tokens', tokens, 'ts', now)
  redis.call('EXPIRE', KEYS[1], math.ceil(capacity / rate) + 60)
  return {1, math.floor(tokens)} -- allowed
end

redis.call('HMSET', KEYS[1], 'tokens', tokens, 'ts', now)
redis.call('EXPIRE', KEYS[1], math.ceil(capacity / rate) + 60)
return {0, 0} -- rejected (HTTP 429)
```

## 6. Deep Dive: Multi-Region Sync & Extreme Scale

Sending every global API call across an ocean to one Redis cluster adds `80–150 ms` — completely breaking the `< 5 ms` budget!
- **Option A — Regional Redis + Sticky GeoDNS:** Route each customer to their nearest region's Redis cluster (`< 2 ms`). Only breaks strict accuracy if an attacker deliberately splits requests across 3 continents simultaneously.
- **Option B — Local In-Memory + Periodic Async Sync:** Each gateway batches local deltas every `250 ms`–`1s` to regional Redis. Handles **millions of RPS** with `< 0.05 ms` overhead — trading tiny brief over-allowance during spikes for blazing speed and Redis resilience!

## Review Questions

1. **Why is `X-RateLimit-Reset` + jittered `Retry-After` critical for well-behaved SDK clients?**
   - *Answer:* Without a staggered `Retry-After`, thousands of throttled clients retry at the exact top of the next minute, recreating the same burst immediately.
2. **What happens if a shared NAT gateway (like a university campus or corporate VPN) gets rate-limited strictly by IP?**
   - *Answer:* One noisy user locks out thousands of innocent employees. Always prefer limiting by **authenticated `user_id` / `api_key`** first, reserving IP limits for unauthenticated endpoints.
