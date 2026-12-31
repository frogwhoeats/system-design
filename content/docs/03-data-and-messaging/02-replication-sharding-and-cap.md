---
title: "Replication, Sharding & CAP"
description: "Scale stateful databases beyond one machine using leader-follower replication, quorums, split-brain prevention, sharding strategies, hot-key salting, and CAP/PACELC."
chapter: "08"
part: "Data & Messaging"
track: "curriculum"
category: "Databases"
level: "Advanced"
readTime: "17 min"
diagram: "replication-sharding"
badge: "Must read"
popular: true
order: 8
---

Stateless app servers scale effortlessly: launch 20 more containers and traffic spreads instantly. Databases are fundamentally harder because **copies must agree on state** — and the speed of light caps how fast agreement travels between racks, zones, and continents.

## Replication Topologies Compared

```text title="diagram:replication-sharding"
  Writes ──▶ [Primary (Leader)] ──(sync/async WAL)──▶ [Replica 1] ◀── Reads
                     │
                     └────────────(async WAL)───────▶ [Replica 2] ◀── Reads
```

| Topology | Write Path | Strengths | Main Risks & Complexity |
| --- | --- | --- | --- |
| **Single-Leader (Leader-Follower)** | All writes hit 1 primary; replicas serve reads | Simple linear write ordering; zero write conflicts | Primary write ceiling; replication lag; failover automation |
| **Multi-Leader** | 1 leader per region accepts local writes | Fast local writes across continents; region-outage tolerance | **Write conflicts** (requires LWW timestamps, CRDTs, or app merge) |
| **Leaderless (Quorum — Dynamo)** | Client writes to `W` of `N` nodes, reads `R` of `N` nodes | Zero single leader SPOF; ultra-high write availability | Complex repair (`read repair`, `anti-entropy` Merkle trees), stale reads if `W+R ≤ N` |

### Quorum Math (`W + R > N`)

In a leaderless cluster with **`N = 3`** replicas per key:
- Setting **`W = 2, R = 2`** guarantees at least **1 overlapping node** between every write set and read set (`2 + 2 = 4 > 3`).
- Setting **`W = 1, R = 3`** optimizes blazing fast writes at the cost of slower reads.
- Setting **`W = 3, R = 1`** optimizes fast reads, but **1 dead node blocks writes**.
- *Subtle caveat:* Clock skew and concurrent partial writes ("sloppy quorums") mean `W + R > N` alone does **not** guarantee full linearizability unless paired with version vectors or consensus (Raft/Paxos).

### Sync vs Async Replication & Read-After-Write Bugs

- **Synchronous:** Primary waits for at least 1 replica `fsync` before confirming `200 OK`. **Zero data loss (RPO = 0)**, but latency rises by cross-AZ RTT (`+1–3 ms`) or cross-region RTT (`+80–150 ms`). Use **semi-synchronous** (wait for 1 standby, async to the rest) so one sluggish replica never stalls the whole cluster.
- **Asynchronous:** Primary commits immediately and ships WAL logs afterward. Fastest writes, but a sudden primary crash can drop recent unreplicated transactions, and users hit **replication lag** (*"I just updated my profile name, refreshed, and saw the old name!"*).

**Three practical fixes for replication lag:**
1. **Read-your-own-writes:** After a user updates an entity, route that user's reads to the **primary** (or pass the commit `LSN` token and wait until the replica catches up) for the next `2–5 seconds`.
2. **Monotonic reads:** Pin a given user session to the **same replica** so time never appears to jump backward between refreshes.
3. **Separate analytics replicas:** Never run a 10-minute `GROUP BY` report on the same replica powering user traffic — it bloats buffer pools and causes replication lag spikes.

### Split-Brain & Fencing Tokens

When a network glitch isolates the old primary, a failover controller might promote Replica 1 while the old primary still thinks it is leader — **two leaders accept conflicting writes simultaneously (split-brain)**!
- **Fix:** Use **consensus-backed leader election** (etcd, Raft, Patroni) so a minority partition cannot elect a leader, plus **fencing tokens** (monotonically increasing epoch numbers rejected by storage if stale).

## Horizontal Sharding (Partitioning)

When your dataset outgrows a single primary's RAM/disk, or **write QPS** overwhelms one leader (remember read replicas don't scale writes!), split rows horizontally across independent **shards**.

| Strategy | Formula | Strengths | Weaknesses |
| --- | --- | --- | --- |
| **Hash Sharding** | `hash(shard_key) % S` | Uniform data & write spread | Slow cross-shard range scans; painful resharding unless using vnodes/consistent hash |
| **Range Sharding** | `Jan → S1, Feb → S2` | Blazing fast range queries (`BETWEEN`) | **Write hotspot** — every new row hits today's latest shard! |
| **Directory / Lookup Sharding** | Lookup table `tenant → shard` | Effortless enterprise tenant pinning & zero-downtime moves | Extra lookup hop (cache heavily!) & metadata SPOF |

### How to Choose a Shard Key

Ask three questions:
1. **High cardinality?** (Yes: `user_id`, `tenant_id`, `conversation_id`. No: `country`, `status`, `boolean`.)
2. **Aligned with top queries?** (In a multi-tenant SaaS, sharding by `tenant_id` keeps 95% of queries **single-shard**!)
3. **No sequential hotspot?** (Avoid raw `created_at` or auto-increment IDs for high-write OLTP.)

### Pain Points After Sharding (Be Ready for Them!)

- **Cross-shard joins & transactions:** Avoid them in the hot path — denormalize small read fields, use application-side merges, or move cross-tenant queries to ClickHouse/OpenSearch.
- **Global secondary indexes:** Either maintain **local indexes** per shard (scatter-gather reads) or build a dedicated **async inverted index** in OpenSearch/DynamoDB GSIs.
- **Celebrity / Hot-Key Problem:** One viral SKU or celebrity account melts a single shard even under perfect hash sharding. Mitigate via **key salting** (split writes across `likes:post42#0` … `#9` and sum on read) + heavy edge caching.

## CAP & PACELC Theorems

During a **network partition (P)** between data centers (partitions *will* happen, so `P` is non-negotiable), every distributed store must choose:
- **CP (Consistency + Partition Tolerance):** Reject/error requests on the minority side so nobody reads divergent or stale data. (*etcd, ZooKeeper, HBase, Spanner, single-leader SQL with quorum commit.*)
- **AP (Availability + Partition Tolerance):** Keep accepting reads and writes on both sides even if data temporarily diverges; reconcile later. (*Cassandra, DynamoDB default reads, CouchDB, DNS.*)

**PACELC** finishes the sentence for the 99.9% of time when there is **no** partition:
- *If **P**artition:* choose **A**vailability or **C**onsistency.
- ***E**lse (normal healthy operation):* choose **L**atency or **C**onsistency.

| System | Classification | Plain-English Meaning |
| --- | --- | --- |
| **Cassandra / DynamoDB (default)** | **PA/EL** | Stay available on partitions; favor low latency over strict consistency normally |
| **Google Spanner / CockroachDB** | **PC/EC** | Refuse inconsistent writes always; accept cross-region latency for strict consistency |
| **MongoDB (default write concern)** | **PA/EC** | Configurable per query via read/write concern |

## Review Questions

1. **You add 5 read replicas to PostgreSQL, yet checkout latency keeps rising during Black Friday. Why?**
   - *Answer:* Read replicas only offload `SELECT` traffic. Checkout is **write-bound** (locks, inventory decrements, inserts), which all still serialize on the **single primary**. You need query/index optimization, lock reduction, pooling (PgBouncer), or horizontal sharding.
2. **Explain why `N = 3, W = 2, R = 1` does *not* guarantee read-your-own-writes.**
   - *Answer:* Because `W + R = 3` is not strictly greater than `N = 3`. The single replica chosen for a read might be the exact 1 node that did not receive the latest write yet.
