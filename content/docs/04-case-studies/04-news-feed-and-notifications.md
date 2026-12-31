---
title: "Design a News Feed & Notification System"
description: "Combine fan-out on write and fan-out on read for celebrities, replace offset pagination with cursors, rank efficiently, and architect a reliable multi-channel notification pipeline."
chapter: "13"
part: "Blueprints"
track: "blueprints"
category: "Case Studies"
level: "Advanced"
readTime: "17 min"
diagram: "news-feed"
badge: "NEW"
isNew: true
order: 13
---

Social feeds and notification pipelines represent one of the clearest core trade-offs in distributed systems: **push work to write time (fast reads, heavy writes)** vs **defer work to read time (zero write amplification, slower reads)** — and how real production systems combine both.

## 1. Requirements & Scale

- **Functional:**
  - Publish posts (text, images, video pointers).
  - Read a personalized home timeline ordered by time or relevance score.
  - Deliver multi-channel notifications (**push**, **email**, **SMS**, **in-app badge**) reliably with user opt-out preferences and quiet hours.
- **Non-Functional:**
  - `100M` DAU, `50M` new posts/day (`~500 writes/sec` avg, `~1,500 peak`).
  - `2B` feed refreshes/day (`~20,000 reads/sec` avg, **`~60,000 peak`** — heavily read-skewed!).
  - p99 timeline load **`< 150 ms`**.
  - Eventual consistency (`1–5s` delay before a new post appears is totally acceptable).

## 2. Hybrid Fan-Out Architecture (The Celebrity Problem)

```text title="diagram:news-feed"
  [Author Posts] ──▶ [Post Service] ──▶ [Fan-Out Workers]
                                            ├──(normal user)──▶ Push post_id into Redis timelines
                                            └──(celebrity)────▶ Store once; merge on read time
  [Reader Opens App] ──▶ [Feed Service] ──▶ Redis Timeline + Celebrity Posts ──▶ Rank & Hydrate
```

| Strategy | Read Latency | Write Cost per Post | Celebrity (50M Followers) |
| --- | --- | --- | --- |
| **Fan-Out on Write (Push)** | Blazing fast (`1` Redis list read) | `O(followers)` | **Catastrophic** — 1 tweet creates 50M writes and minutes of lag! |
| **Fan-Out on Read (Pull)** | Slow (`O(following)` queries + merge) | `O(1)` | Effortless |
| **Hybrid (Industry Standard)** | **Fast (`< 50 ms`)** | **Bounded** | **Safe** — celebrities stay pull-only! |

### Step-by-Step Hybrid Execution

1. **Normal author (`< 10,000` followers) posts:**
   - Persist post in DB → emit `post.created` event to **Kafka**.
   - Fan-out workers fetch follower IDs from the Social Graph cache and push **only the tiny `(post_id, author_id, ts)` tuple (~24 B)** into each *active* follower's Redis sorted set (`ZADD feed:u42 ts post_id`, capped at latest `500` items via `ZREMRANGEBYRANK`).
   - **Cost saver:** Skip users inactive for **`> 30 days`** (rebuild their feed lazily on return!).
2. **Celebrity (`>= 10,000` followers) posts:**
   - **Skip fan-out completely.** Append once to the celebrity's cached `outbox` sorted set in Redis.
3. **Reader opens app (`GET /v1/feed?cursor=...`):**
   - Fetch top `50` post IDs from the reader's Redis timeline.
   - Fetch recent posts from the handful of celebrities the reader follows (`MGET` / parallel Redis read).
   - Merge, deduplicate, filter muted/blocked/deleted posts, and optionally score via lightweight ranker.
   - **Hydrate** full post bodies, author avatars, and like counts in **one batch `MGET`** (never run N+1 DB lookups in a loop!).

### Cache Memory Sizing

- `100M` active users × `500` timeline entries × `24 bytes` = **`1.2 TB`** across Redis Cluster (easily partitioned across e.g. `20` × `64 GB` memory nodes + replicas). Storing only lightweight IDs instead of full JSON bodies cuts RAM by **`20×–40×`**!

## 3. Why Cursor Pagination Beats `OFFSET`

Never paginate a live feed with `SELECT ... LIMIT 20 OFFSET 200`:
- When 3 new posts arrive while the user scrolls, rows shift down and the user sees **3 duplicate posts**.
- Databases still scan and discard all 200 skipped rows (`O(offset)`).

Use **cursor pagination** keyed on `(score_or_ts, post_id)`:
- First page: `GET /v1/feed?limit=20` → returns `next_cursor = "1735660800_981273"`.
- Next page: `ZREVRANGEBYSCORE feed:u42 (1735660800 -inf LIMIT 0 20` → **`O(log N)`** speed, zero duplicates, immune to newly inserted items!

## 4. Multi-Channel Notification Pipeline

Notifications look tiny until a bug accidentally spams 10M users or a sluggish SMS vendor backs up password resets:

1. **Event Ingestion:** Order, Chat, and Social services emit typed events onto Kafka (`notif.requested`).
2. **Preference, Frequency Cap & Quiet Hours Filter:** Check user opt-ins, timezone quiet hours (`10 PM–8 AM`), and rolling caps (max `3` promo pushes/day).
3. **Deduplication:** Check `idempotency_key` in Redis (`SET notif:<key> 1 NX EX 86400`) so retried Kafka events never send two identical *"Order Shipped"* texts.
4. **Priority Lane Isolation (Bulkhead):**
   - **Critical lane:** 2FA/OTP codes, security alerts, payment confirmations (`< 3s` SLA).
   - **Standard lane:** Likes, replies, comments.
   - **Bulk lane:** Weekly digests, marketing promos (isolated so a 5M campaign never slows OTPs!).
5. **Channel Workers + Retries + DLQ:** Separate worker pools talk to **APNs / FCM / SES / Twilio**. Retry transient `5xx`/`429` with exponential backoff + jitter; automatically prune permanently invalid device tokens (`410 Unregistered`) from the device table!

## Review Questions

1. **Why store only `post_id` (not full text + image URLs) inside each follower's Redis timeline list?**
   - *Answer:* Storing full payloads duplicates a popular post thousands of times (ballooning RAM by `20×+`) and causes stale edits/deletes. Hydrating post bodies once at read time keeps RAM compact and ensures edits/deletes reflect everywhere immediately.
2. **What happens if a user deletes a post that was already fanned out to 8,000 Redis timelines?**
   - *Answer:* Mark it deleted in the primary post store + invalidate its post cache entry. During **hydration** on read, deleted posts simply vanish automatically — no need to eagerly scan and mutate 8,000 timeline lists!
