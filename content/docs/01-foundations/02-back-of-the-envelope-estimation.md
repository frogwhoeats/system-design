---
title: "Back-of-the-Envelope Estimation"
description: "Master practical QPS, storage, memory, bandwidth, and hardware sizing math with latency anchors and three worked production examples."
chapter: "02"
part: "Foundations"
track: "curriculum"
category: "Fundamentals"
level: "Beginner"
readTime: "14 min"
diagram: "latency-scale"
order: 2
---

Back-of-the-envelope math is not about producing four decimal places. It answers the single most important architectural question in under three minutes: **does this system fit on 1 node, 10 nodes, or 1,000 nodes — and which resource (CPU, RAM, disk, or network) breaks first?**

## Powers of Two, Time & Traffic Shortcuts

Keep this tiny mental table handy so calculations never stall your thinking:

| Constant | Exact Value | Quick Approximation |
| --- | --- | --- |
| Seconds in a minute | `60` | `60` |
| Seconds in an hour | `3,600` | `3.6 × 10^3` |
| Seconds in a day | `86,400` | **`100,000` (`10^5`)** |
| Seconds in a month (30d) | `2,592,000` | **`2.5 × 10^6`** |
| Seconds in a year (365d) | `31,536,000` | **`3 × 10^7`** |
| `1M` (`10^6`) events / day | `11.57 / sec` | **`~10 QPS`** |
| `10M` (`10^7`) events / day | `115.7 / sec` | **`~100 QPS`** |
| `100M` (`10^8`) events / day | `1,157 / sec` | **`~1,000 QPS`** |
| `1B` (`10^9`) events / day | `11,574 / sec` | **`~10,000 QPS`** |

Data size shortcuts (decimal powers of 10 are cleaner for network and disk sizing):
- **`1` ASCII char** = `1 byte` · **`1` Unicode char (UTF-8)** = `1–4 bytes`
- **`1` UUID** = `16 bytes` binary (`36 bytes` as string) · **`1` BigInt ID** = `8 bytes`
- **`1 KB`** = `10^3 B` · **`1 MB`** = `10^6 B` · **`1 GB`** = `10^9 B` · **`1 TB`** = `10^12 B` · **`1 PB`** = `10^15 B`
- **Network throughput sanity check:** `1 Gbps` ≈ `125 MB/sec` theoretical (~`100 MB/sec` usable). `10 Gbps` ≈ `1 GB/sec` usable.

## Latency Numbers Every Engineer Should Know

Look at the **jumps between tiers**, not exact hardware spec sheets. Crossing a single ocean costs roughly **1.5 million times** longer than reading RAM!

```text title="diagram:latency-scale"
  L1 cache ref         ██                           1 ns
  Main memory (RAM)    ████                       100 ns
  SSD random read      █████████                  100 µs (0.1 ms)
  Same-AZ network RTT  ████████████               500 µs (0.5 ms)
  Cross-AZ network RTT ███████████████              2 ms
  Cross-region RTT     ████████████████████████   150 ms
```

| Operation | Approx. Latency | Human Scale (`1 ns = 1 s`) | Design Implication |
| --- | --- | --- | --- |
| L1 cache reference | `1 ns` | 1 second | CPU-local loops are nearly free |
| Mutex lock / unlock | `25 ns` | 25 seconds | Fine unless contended across dozens of cores |
| Main memory (RAM) | `100 ns` | 1.7 minutes | In-memory indexes & caches shine |
| Compress 1 KB (LZ4/Snappy) | `3–10 µs` | 1–3 hours | Worth it before sending big blobs over WAN |
| NVMe SSD random read (4 KB) | `100 µs` | ~1.2 days | Fast enough for modern B-Trees |
| Same-AZ network RTT | `0.5 ms` | ~6 days | Batch RPCs to avoid chatty N+1 fan-outs |
| Spinning HDD seek | `10 ms` | ~4 months | Never use for hot random-read OLTP |
| Cross-region RTT (US ↔ EU) | `150 ms` | **~4.7 years** | Only CDNs & multi-region replicas fix physics |

## The Golden Peak Factor Rule

Average QPS hides disasters. Traffic follows diurnal curves (quiet at 3 AM, busy at lunch and evening) plus sudden spikes (push notifications, breaking news, flash sales):
- **Standard consumer apps:** `Peak = 2× – 3× Average`
- **Ticket drops / sports / breaking news:** `Peak = 10× – 50× Average`
- **Cron jobs & batch retries:** Can produce `100×` spikes if not jittered!

Always compute **both** average and peak — and design databases/rate limiters for peak with safety headroom (target `~60–70%` utilization at peak so autoscaling has time to react).

## Worked Example 1: Microblogging Platform (Twitter-Scale)

**Assumptions:**
- `100M` MAU, `50M` DAU
- Each DAU writes `2` posts/day and refreshes their timeline `20` times/day
- `10%` of posts include a `500 KB` compressed image; `2%` include a `5 MB` video clip
- Average post metadata + text = `500 bytes`
- Retention = `5 years`

### Traffic (QPS)
- **Write QPS:** `(50M × 2) / 10^5 = 1,000 writes/sec` avg → **`~3,000 writes/sec` peak**
- **Read QPS:** `(50M × 20) / 10^5 = 10,000 reads/sec` avg → **`~30,000 reads/sec` peak**
- **Read:Write ratio:** **`10:1`** (cache reads aggressively!)

### Storage (5 Years)
- **Text:** `100M × 500 B = 50 GB/day` → `50 GB × 365 × 5 ≈ 91 TB`
  - Add `3×` for replication + secondary indexes + backups = **`~273 TB` total DB footprint** (requires sharded storage)
- **Images:** `10M × 500 KB = 5 TB/day` → **`9.1 PB` over 5 years**
- **Videos:** `2M × 5 MB = 10 TB/day` → **`18.2 PB` over 5 years**
  - Media must live in **object storage (S3)** with lifecycle policies — never in SQL!

### Bandwidth (Egress Dominates!)
- **Image ingress:** `5 TB / 10^5 s = 50 MB/sec` (`400 Mbps`)
- If each post image is viewed `10×` on average → **Image egress:** `500 MB/sec` (`4 Gbps`!) — offload **90%+** to a **CDN** to cut origin bandwidth bills dramatically.

### Hot Cache Memory (80/20 Rule)
- Caching the hottest `20%` of daily posts (just text metadata): `100M × 0.2 × 500 B = 10 GB`
- Fits comfortably inside a single `32 GB` Redis primary (+ replica for HA).

## Worked Example 2: Analytics Event Ingestion

Suppose `50,000` websites send `1,000` events/sec total during peak, each `1 KB` JSON payload:
- **Peak ingress bandwidth:** `1,000 × 1 KB = 1 MB/sec` (tiny — 1 server's NIC handles this easily!)
- **Monthly raw events:** `1,000 × 2.5 × 10^6 = 2.5B rows/month` (`2.5 TB/month` uncompressed, `~400 GB/month` columnar compressed in ClickHouse/Parquet).
- **Insight:** This system is **not** bandwidth-bound — it is **storage/query-scan bound**. Batch inserts into Kafka + columnar OLAP beats row-by-row Postgres inserts.

## Worked Example 3: Estimating Server Count

Suppose a stateless API server handles `1` request in `20 ms` CPU time (with async I/O waiting `30 ms` on DB/Redis). With `8` CPU cores:
- Pure CPU ceiling per server: `8 cores × (1,000 ms / 20 ms) = 400 RPS`
- Design for `60%` max CPU headroom → **`~240 RPS / server`**
- To serve `3,000 peak RPS`: `3,000 / 240 = 13 servers` (round to **`15–16` across 3 AZs**, so losing 1 entire AZ leaves `~10` servers — or scale to `20` to survive a full AZ outage cleanly!).

## Common Estimation Traps

1. **Ignoring replication & indexes:** Raw row size is almost never your real disk usage. Secondary indexes, WAL logs, MVCC bloat, and 3× replication commonly multiply size by **3×–5×**.
2. **Forgetting egress cost:** On cloud providers, **storing** 1 PB is far cheaper than **serving** 1 PB repeatedly without a CDN.
3. **Mixing bits and bytes:** Network cards report **Mbps / Gbps** (bits); files and payloads report **MB / GB** (bytes). Always divide bits by `8` (or `10` for framing overhead)!
4. **Assuming uniform load:** A single viral video or celebrity tweet breaks averages instantly — always ask *"what is the worst-case hot key?"*

## Review Questions

1. **A service serves 100M reads/day and each response is 10 KB. What is approximate average egress bandwidth?**
   - *Answer:* `100M / 10^5 = 1,000 RPS`. `1,000 × 10 KB = 10 MB/sec` (`~80 Mbps` avg, `~240 Mbps` at 3× peak).
2. **Why is Redis RAM cheap enough to hold 10 GB of hot metadata but far too expensive for 10 PB of user videos?**
   - *Answer:* RAM costs roughly `50×–100×` more per GB than SSD and `300×+` more than object storage (S3). Cache small, hot pointers/metadata in RAM and stream large binaries from S3 + CDN.
