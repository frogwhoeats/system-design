---
title: "Architecture Trade-Offs Cheat Sheet"
description: "Comprehensive side-by-side decision matrix and production checklist covering protocols, caching, storage, replication, messaging, and reliability."
chapter: "R2"
part: "Reference Desk"
track: "reference"
category: "Reference"
level: "Intermediate"
readTime: "7 min"
diagram: "design-framework"
order: 15
---

In system design there are **no universally right answers** — only trade-offs that match (or fight) your dominant constraint.

## Master Architecture Decision Matrix

| Decision | Pick Option A when… | Pick Option B when… |
| --- | --- | --- |
| **REST vs gRPC** | Public APIs, browsers, third-party debugging | Internal service-to-service, strict `.proto` contracts, streaming, low latency |
| **SSE vs WebSockets** | Server → Client live streams (AI tokens, status feeds) | Full-duplex bidirectional (chat, multiplayer, collab docs) |
| **L4 vs L7 Load Balancer** | Raw TCP/UDP packet volume, minimal overhead | Path/header routing, TLS termination, canary splits, rate limits |
| **Round Robin vs Least Conn / P2C** | Uniform fast requests on identical servers | Variable latencies, slow exports, large fleets |
| **SQL vs NoSQL** | ACID transactions, joins, flexible ad-hoc queries | Massive append scale, rigid key-based access, multi-region AP |
| **B-Tree vs LSM-Tree** | Read-heavy / mixed OLTP, predictable point lookups | Write-heavy append logs, chat messages, time-series |
| **Strong (CP) vs Eventual (AP)** | Money, seat inventory, unique handles, locks | Likes, view counts, DNS, cached social feeds |
| **Sync vs Async Replication** | Zero data loss required (`RPO = 0`) within region | Low cross-region latency matters more than zero lag |
| **Hash vs Range Sharding** | Even write distribution, point lookups by ID | Frequent date/ID range scans (watch for hot latest shard!) |
| **Cache-Aside vs Write-Through** | Read-heavy apps, resilient to cache downtime | Cache must stay immediately fresh on every write |
| **Task Queue vs Event Log (Kafka)** | One worker executes and deletes each job | Multiple consumer groups need replayable ordered streams |
| **Fan-Out Write vs Read** | Small/medium follower graphs (`< 10K`), fast reads | Celebrity accounts with millions of followers (**hybrid!**) |
| **301 vs 302 Redirect** | Permanent target, lowest server load | Accurate click analytics & editable/revocable destinations |
| **Cursor vs Offset Pagination** | Large live datasets, infinite scroll, stable order | Tiny static admin tables needing page-number jumps |

## Production Readiness Checklist (Before You Ship)

Run every major design doc through these 10 questions:

1. **Timeouts & retries:** Does *every* outbound network call have a connect timeout, read timeout, bounded retry budget, and exponential backoff + jitter?
2. **Idempotency:** If a client or queue retries a `POST`/event twice, is state still exact?
3. **Dual writes:** Do you ever mutate a DB *and* publish to a queue without the **Transactional Outbox** pattern?
4. **Hot keys & skew:** What happens if one tenant or viral link sends `50%` of your peak RPS?
5. **Failure domain:** If one entire Availability Zone disappears tonight, does your service stay healthy?
6. **Health checks:** Is `/livez` free of downstream DB checks so a DB blip cannot trigger pod restart loops?
7. **Graceful degradation:** Which secondary features can shed load cleanly to protect the core revenue path?
8. **Backups & restores:** Have you actually *tested restoring* a backup recently?
9. **Observability:** Are **Latency (p95/p99), Traffic, Errors, Saturation** dashboards and SLO burn-rate alerts wired up?
10. **Security edges:** Rate limits, input validation, least-privilege IAM, encrypted transit (TLS), and secret rotation automated?

## The Seven Golden Rules

1. **Start simple** — monolith + PostgreSQL + Redis goes shockingly far.
2. **Measure before sharding** — exhaust indexes, query plans, pooling, replicas, and caching first.
3. **Eliminate round trips** — batching beats micro-optimizing CPU loops every time.
4. **Bound every resource** — queues, pools, retries, TTLs, and payload sizes.
5. **Add jitter everywhere** — TTLs, cron jobs, backoff timers, and polling intervals.
6. **Separate hot and cold paths** — blobs to S3, analytics to OLAP, slow side effects to Kafka.
7. **State trade-offs explicitly** — name both what your design wins *and* what pain it accepts.
