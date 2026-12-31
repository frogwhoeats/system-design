---
title: "Latency & Scale Numbers Cheat Sheet"
description: "Quick-reference desk sheet covering hardware latencies, single-node throughput ballparks, traffic conversions, storage multipliers, and availability budgets."
chapter: "R1"
part: "Reference Desk"
track: "reference"
category: "Reference"
level: "Beginner"
readTime: "6 min"
diagram: "latency-scale"
order: 14
---

Keep this desk sheet open during design reviews, RFC drafting, and architecture interviews to sanity-check numbers in seconds.

## Hardware & Network Latencies

```text title="diagram:latency-scale"
  L1 cache ref         ██                           1 ns
  Main memory (RAM)    ████                       100 ns
  SSD random read      █████████                  100 µs (0.1 ms)
  Same-AZ network RTT  ████████████               500 µs (0.5 ms)
  Cross-AZ network RTT ███████████████              2 ms
  Cross-region RTT     ████████████████████████   150 ms
```

| Action | Typical Latency | Relative Cost | Design Implication |
| --- | --- | --- | --- |
| L1 / L2 CPU cache | `1–10 ns` | `1×` | In-register compute is free |
| Mutex lock / unlock | `~25 ns` | `25×` | Watch contention on shared hot locks |
| Main memory (RAM) | `~100 ns` | `100×` | Basis for in-memory indexes & caches |
| Compress 1 KB (LZ4/Snappy) | `3–10 µs` | `~5,000×` | Worth it before WAN egress |
| NVMe SSD random read (4 KB) | `~100 µs` | `100,000×` | Strong OLTP foundation |
| Same-AZ network RTT | `~0.5 ms` | `500,000×` | Always batch chatty N+1 RPCs |
| Cross-AZ network RTT | `~1–3 ms` | `2,000,000×` | Cost of sync multi-AZ replication |
| Spinning HDD seek | `~10 ms` | `10,000,000×` | Avoid for random OLTP |
| Cross-region RTT (US ↔ EU) | `~80–150 ms` | **`150,000,000×`** | Only solved by CDNs & multi-region replicas |

## Single-Node Throughput Ballparks

Actual numbers depend on payload size, TLS, and hardware, but these anchors catch wildly unrealistic plans:

| Component | Rough Single-Node Ceiling | Dominant Bottleneck |
| --- | --- | --- |
| **NGINX / Envoy L7 proxy** | `50k–100k RPS` | TLS CPU & NIC bandwidth |
| **Redis (in-memory)** | `80k–150k ops/sec` | Single-threaded event loop + network |
| **Kafka broker** | `100k+ msgs/sec` | Sequential disk I/O + NIC |
| **PostgreSQL (indexed reads)** | `10k–30k QPS` | Buffer cache hit ratio + connection pool |
| **PostgreSQL (OLTP writes)** | `2k–10k writes/sec` | WAL `fsync` + secondary index maintenance |
| **ScyllaDB / Cassandra node** | `20k–100k+ ops/sec` | CPU cores + NVMe compaction headroom |

## Traffic & Storage Quick Conversions

| Daily Volume | Average QPS (`÷ 10^5`) | Peak QPS (`3×`) | 1 KB Row / Day | 1 KB Row / 5 Years |
| --- | --- | --- | --- | --- |
| `1M / day` | `~10 QPS` | `~30 QPS` | `1 GB` | `1.8 TB` |
| `10M / day` | `~100 QPS` | `~300 QPS` | `10 GB` | `18 TB` |
| `100M / day` | `~1,000 QPS` | `~3,000 QPS` | `100 GB` | `180 TB` |
| `1B / day` | `~10,000 QPS` | `~30,000 QPS` | `1 TB` | `1.8 PB` |

## Practical Sizing Multipliers

- **Network rule:** `1 Gbps` ≈ `100 MB/s` usable · `10 Gbps` ≈ `1 GB/s` usable.
- **Real disk footprint:** Raw data size × **`3×`** (replication) × **`1.3–1.5×`** (indexes, WAL, vacuum headroom).
- **Safe CPU target at peak:** **`~60%`** utilization (gives autoscaling room to absorb spikes and survive a lost AZ).
- **Availability budgets:** `99.9%` = `43.8 min/mo` · `99.99%` = `4.38 min/mo` · `99.999%` = `26.3 sec/mo`.
