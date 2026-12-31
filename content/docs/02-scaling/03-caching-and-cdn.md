---
title: "Caching & CDN"
description: "Cut latency by orders of magnitude with multi-layer caching, CDN origin shielding, read/write policies, eviction algorithms, invalidation, and stampede protection."
chapter: "06"
part: "Scaling & Traffic"
track: "curriculum"
category: "Scaling"
level: "Intermediate"
readTime: "16 min"
diagram: "caching-layers"
badge: "Popular"
popular: true
order: 6
---

Serving a hot record from RAM takes **~0.1–0.5 ms**. Computing that same payload via a multi-table SQL join on disk can easily consume **20–250 ms** and burn database CPU that other users need. Caching keeps fast, temporary copies of expensive work close to the reader — **trading slight staleness and extra memory for massive latency and cost wins**.

## The Five Layers of Caching

```text title="diagram:caching-layers"
  [Browser Cache] ──▶ [CDN Edge] ──▶ [API Gateway] ──▶ [App + Redis] ──▶ [DB Buffer Pool]
    0 ms (local)       ~15 ms          ~2 ms              ~1 ms            disk fallback
```

1. **Browser / Device Cache:** Controlled via HTTP headers (`Cache-Control: public, max-age=31536000, immutable` for fingerprinted JS/CSS/images; `ETag` + `304 Not Modified` for revalidation).
2. **CDN Edge PoPs (Cloudflare, CloudFront, Fastly):** Serve images, videos, static bundles, and cacheable API `GET`s from PoPs ~10–30 ms away from global users.
   - **Push CDN:** You proactively upload assets during deploy/ingest (great for low-churn static sites and small media catalogs).
   - **Pull CDN:** Edge fetches from origin on first miss and caches according to headers (standard for dynamic user-generated media).
   - **Origin Shield:** Adds one intermediate regional cache layer between 200+ global edge PoPs and your origin so a cold popular file only hits your origin **once**, not 200 times!
3. **API Gateway / Varnish:** Short-TTL micro-caching (`s-maxage=5, stale-while-revalidate=30`) absorbs massive viral read spikes on public pages with almost invisible staleness.
4. **Application Local (L1) + Distributed Cache (L2 — Redis/Memcached):** L1 in-process LRU avoids even a 0.5 ms Redis hop for ultra-hot config keys; L2 Redis shares state across hundreds of stateless app replicas.
5. **Database Engine Buffer Pool:** Postgres `shared_buffers` and MySQL InnoDB buffer pool automatically hold hot B-Tree pages in RAM.

## Read & Write Strategies Compared

| Strategy | Flow | Pros | Cons | Best For |
| --- | --- | --- | --- | --- |
| **Cache-Aside (Lazy Loading)** | Read: check cache → miss → read DB → populate cache. Write: update DB → **delete** cache key | Resilient to cache crashes; only caches actually requested data | First read misses; slight staleness window on races | **Default for 90% of apps** |
| **Read-Through** | App asks cache; cache plugin loads from DB on miss | Simpler caller code | Couples cache tier tightly to DB schema | Standard key-value ORM layers |
| **Write-Through** | App writes to cache; cache **synchronously** writes to DB | Cache stays fresh immediately | Higher write latency (2 sync hops) + caches cold writes | Rarely read-stale profiles/configs |
| **Write-Back (Write-Behind)** | App writes to cache; cache batches async flushes to DB | Extreme write throughput (collapses 1,000 updates into 1) | **Data loss risk** if cache crashes before flush | View counts, likes, telemetry |

> **Delete, don't update on write (Cache-Aside):** Under concurrent updates, updating the cache (`SET user:1 = new`) risks overwriting a newer value with an older one from a slow thread. **Deleting** (`DEL user:1`) after the DB commit ensures the next reader loads clean state from the source of truth!

### Redis vs Memcached

| Feature | Redis | Memcached |
| --- | --- | --- |
| **Data structures** | Strings, Hashes, Lists, Sets, Sorted Sets, Streams, HyperLogLog, Bitmaps | Simple string key-value only |
| **Persistence** | Optional RDB snapshots & AOF log | Purely volatile RAM |
| **Replication / HA** | Built-in primary-replica, Sentinel, Redis Cluster | Client-side consistent hashing only |
| **Threading** | Mostly single-threaded core (great atomicity via Lua) | Multi-threaded pure cache |
| **Pick when** | Leaderboards, rate limiters, queues, sessions, rich caching | Massive ultra-simple stateless string caching |

## Eviction Policies

| Policy | Drops Which Key? | Strengths | Weakness |
| --- | --- | --- | --- |
| **LRU (Least Recently Used)** | Untouched for longest time | Simple, fast `O(1)` doubly linked list + hash map | One-time batch scan can flush hot keys |
| **LFU (Least Frequently Used)** | Fewest total hits (with decay) | Protects evergreen viral keys from scan bursts | Newly popular keys take time to warm unless decayed |
| **FIFO / TTL** | Oldest inserted / expired | Minimal metadata | Can evict very popular older keys |
| **No-eviction** | Returns OOM errors on write | Prevents silent loss when used as lock/rate store | Writers fail loudly when full |

## Cache Invalidation: The Hard Part

Keep invalidation predictable with **layered defense**:
1. **Explicit delete on commit** for user-edited objects (or CDC via Debezium listening to DB WAL for zero-drift invalidation).
2. **Short sensible TTL** as a safety net so any missed invalidation heals automatically.
3. **Versioned keys / immutable assets** (`app.8f3a2c.js`) whenever possible — immutable data *never* needs invalidation!

## The Three Classic Cache Failure Modes (and Fixes)

1. **Cache Stampede (Thundering Herd):** One ultra-hot key expires and `5,000` concurrent requests miss simultaneously, flattening the database.
   - *Fixes:* **Singleflight / request coalescing** (1 worker recomputes while 4,999 wait for its result), **probabilistic early expiration** (refresh slightly before TTL expires), and **stale-while-revalidate**.
2. **Cache Avalanche:** A bulk job writes 100,000 keys with `TTL = 3600s` at midnight; all 100,000 vanish together at 1:00 AM.
   - *Fixes:* Always add **random TTL jitter** (`base_ttl + random(0, 15%)`) plus circuit breakers.
3. **Cache Penetration:** Malicious or buggy traffic repeatedly requests IDs that **do not exist** (`GET /items/999999999`), missing cache 100% of the time and hammering SQL.
   - *Fixes:* Cache short-TTL **negative results** (`null`, `TTL = 60s`) or place a compact **Bloom filter** in front of the cache to reject impossible keys in microseconds.

## What Should You *Not* Cache?

- **Highly personalized data with zero reuse** (low hit ratio wastes RAM and hurts latency due to extra lookup overhead).
- **Financial balances or seat inventory** where stale reads cause double-spending or overselling.
- **Tiny fast queries** on indexed tables when your database already has plenty of headroom — extra moving parts cost operational complexity.

## Review Questions

1. **Explain `Cache-Control: public, max-age=60, stale-while-revalidate=300` in plain English.**
   - *Answer:* Serve fresh from cache for 60 seconds. Between seconds 60–360, serve the stale copy *immediately* (zero user latency!) while refreshing it asynchronously in the background.
2. **Your Redis cluster is at 90% RAM and an attacker sends millions of random nonexistent UUIDs. What happens and how do you stop it?**
   - *Answer:* Cache penetration fills Redis with misses or slams Postgres. Reject impossible IDs at the edge using a **Bloom filter**, validate format/signature early, rate-limit offending IPs, and cache short-TTL negative entries.
