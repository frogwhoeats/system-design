---
title: "Design a URL Shortener"
description: "Build a read-heavy 100:1 redirection service with Base62 short codes, batched ID generation, 301 vs 302 semantics, hot caching, abuse defense, and async click analytics."
chapter: "11"
part: "Blueprints"
track: "blueprints"
category: "Case Studies"
level: "Beginner"
readTime: "15 min"
diagram: "url-shortener"
badge: "NEW"
isNew: true
popular: true
order: 11
---

A URL shortener (`bit.ly` style) looks deceptively simple — `POST /urls` and `GET /:code` — which makes it one of the best blueprints for practicing **read-heavy caching, unique ID generation, HTTP redirect semantics, and decoupled analytics**.

## 1. Requirements & Scope

- **Functional:**
  - Generate a unique short alias (`https://sho.rt/a9X2kP1`) for any valid long URL.
  - Redirect callers visiting the short URL to the original destination.
  - Optional custom vanity aliases (e.g., `/launch-2026`) and link expiration (`expires_at`).
  - Provide basic click analytics (total clicks, top referrers, country breakdown) without slowing redirects.
- **Non-Functional:**
  - Extremely read-heavy (`100:1` read-to-write ratio).
  - p99 redirect latency **`< 30 ms`** globally (cache hit).
  - High availability (`99.99%` on reads — broken links hurt every campaign using them!).
  - Short codes must be **non-guessable** (competitors shouldn't enumerate link counts or scrape private links).

## 2. Back-of-the-Envelope Estimates

- **Writes:** `100M` new URLs / month → `100M / 2.5×10^6 ≈ 40 writes/sec` avg (`~120 peak`).
- **Reads (`100:1`):** `10B` redirects / month → **`~4,000 reads/sec` avg (`~12,000 peak`)**.
- **Row footprint:** `id (8 B) + short_code (8 B) + long_url (256 B) + owner_id (8 B) + created_at (8 B) + expires_at (8 B) + overhead ≈ 500 B`.
- **5-year total storage:** `100M × 60 months × 500 B = 3 TB` (with `3×` replication + indexes ≈ **`~10 TB`**, cleanly manageable in Postgres with partitioning or DynamoDB).
- **Hot cache RAM (80/20 rule):** Daily hot reads (`10B / 30 × 0.2 ≈ 66M` lookups; unique hot links are far smaller, ~`20M × 500 B ≈ 10 GB` — fits comfortably inside one replicated Redis node!).

## 3. API Design & Data Model

| Endpoint | Purpose | Notes |
| --- | --- | --- |
| `POST /v1/urls` | Create short link | Accepts `{ long_url, custom_alias?, expires_at? }`; supports `Idempotency-Key` |
| `GET /{short_code}` | Redirect | Returns `302 Found` (or `301`) with `Location: <long_url>`, `404` if missing, `410 Gone` if expired |
| `GET /v1/urls/{code}/stats` | Analytics summary | Reads pre-aggregated counts from ClickHouse/Postgres |
| `DELETE /v1/urls/{code}` | Delete link | Auth-checked; evicts Redis & purges CDN cache |

```sql title="urls_schema.sql"
CREATE TABLE short_urls (
  id          BIGINT PRIMARY KEY,
  short_code  VARCHAR(12) UNIQUE NOT NULL,
  long_url    TEXT NOT NULL,
  owner_id    BIGINT,
  expires_at  TIMESTAMPTZ,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Only hot lookup column needs an index (id is PK, short_code has UNIQUE B-Tree)
```

## 4. Short Code Math: Why 7 Base62 Characters?

Using **Base62** (`a–z`, `A–Z`, `0–9` — URL-safe with zero percent-encoding):
- `62^5` = `916M` links *(too small for 5 years)*
- `62^6` = `56.8B` links *(tight headroom)*
- **`62^7` = `3.52 TRILLION` links** *(nearly **600×** our 6 billion 5-year requirement!)*

### Comparing ID Generation Strategies

| Strategy | Collision Risk | Predictable? | Operational Complexity |
| --- | --- | --- | --- |
| **MD5/SHA-256 + truncate 7 chars** | Yes (birthday paradox forces DB check-and-retry) | No | Medium (extra latency on insert) |
| **Key Generation Service (KGS)** | Zero (pre-generated DB ranges) | Yes (random order) | Medium (dedicated service + HA) |
| **Batched Range Allocator + Feistel Mix → Base62** | **Zero** | **No** (reversible bit shuffle hides sequence!) | **Low** — zero per-write coordination! |

**Recommended choice:** Each stateless writer leases a block of `10,000` sequential 64-bit IDs from Postgres/Redis in one call, passes the integer through a fast reversible **bit-permutation / Feistel cipher** (so IDs look random and hide growth metrics), then encodes to **7-char Base62**.

## 5. High-Level Architecture

```text title="diagram:url-shortener"
  [Browser] ──▶ [CDN / Edge] ──▶ [Redirect Service] ──(miss)──▶ [Sharded DB]
                                      │     │
                                 hit  │     └──(async event)──▶ [Kafka] ──▶ [Analytics DB]
                                      ▼
                               [Redis Hot Cache]
```

## 6. Deep Dive: `301` vs `302` Redirects

| Status Code | Semantic Meaning | Browser Caching | Trade-off |
| --- | --- | --- | --- |
| **`301 Moved Permanently`** | Target never changes | Cached aggressively by browsers & proxies — **bypasses your server forever** | Lowest origin load, **broken click analytics** & cannot edit/delete target easily |
| **`302 Found`** *(or `307`)* | Temporary redirect | Re-requests your server on each click (unless overridden with `Cache-Control`) | **Accurate analytics** + editable/revocable destinations, slightly higher read QPS |

**Practical hybrid:** Return **`302`** with a short edge cache header or log clicks at the CDN edge (`Cloudflare Worker` / `CloudFront Functions`) asynchronously — giving both accurate analytics **and** `< 20 ms` global redirects!

## 7. Security, Abuse & Failure Modes

- **Open redirect / phishing / malware:** Screen newly created URLs against Google Safe Browsing / blocklists asynchronously and allow rapid takedown (`410 Gone` + cache purge).
- **Cache penetration attack:** Attackers brute-force random 7-char codes. Defend with a **Bloom filter** in front of Redis + short-TTL negative caching (`null` for 60s) + rate limiting.
- **Hot-link stampede:** One viral tweet points 50,000 users/sec at `/x7K2mP`. Use **singleflight coalescing** + local in-process L1 LRU cache (TTL `5s`) right inside the redirect service.
- **Never update click counts synchronously:** Running `UPDATE short_urls SET clicks = clicks + 1` on every redirect locks the hot row and turns a blazing read system into a deadlocked write nightmare. Always publish click events to **Kafka** and batch-upsert counts into ClickHouse every few seconds!

## Review Questions

1. **Why do you encode integers with Base62 instead of Base64?**
   - *Answer:* Standard Base64 includes `+`, `/`, and `=`, which clash with URL path delimiters and require ugly percent-encoding. Base62 (`0-9a-zA-Z`) is completely URL-safe.
2. **A marketing team complains their `301` short link shows only 12 clicks even though thousands visited. Why?**
   - *Answer:* `301 Moved Permanently` lets browsers and intermediate proxies cache the redirect locally, skipping your server on repeat visits (and making takedowns nearly impossible!). Switch to `302`.
