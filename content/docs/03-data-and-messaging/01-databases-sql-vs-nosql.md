---
title: "Databases: SQL vs NoSQL"
description: "Choose storage engines from first principles by comparing B-Tree vs LSM-Tree internals, WAL, MVCC isolation levels, indexing, ACID vs BASE, and polyglot persistence."
chapter: "07"
part: "Data & Messaging"
track: "curriculum"
category: "Databases"
level: "Intermediate"
readTime: "16 min"
diagram: "storage-engines"
order: 7
---

Choosing a database is rarely about "which brand is fastest." It is about matching **data shape**, **read/write ratio**, **query flexibility**, and **consistency guarantees** to the underlying on-disk storage engine.

## Database Families & When to Use Each

| Family | Examples | Sweet Spot | Strengths | Avoid When |
| --- | --- | --- | --- | --- |
| **Relational (SQL)** | PostgreSQL, MySQL | Users, billing, inventory, bookings, SaaS core | Joins, strict ACID, mature tooling, secondary indexes | Unbounded high-ingest raw telemetry without partitioning |
| **Key-Value** | DynamoDB, Redis | Sessions, carts, feature flags, token buckets | Predictable single-digit ms lookups by key | Ad-hoc multi-attribute filtering and joins |
| **Document** | MongoDB, Firestore | Flexible nested JSON catalogs, CMS docs, configs | Schema agility, read whole aggregate in 1 round trip | Heavy cross-document accounting & joins |
| **Wide-Column** | Cassandra, ScyllaDB | Chat history, activity logs, time-series IoT | Massive horizontal write scale, linear multi-node growth | Dynamic ad-hoc queries (must model 1 table per query) |
| **Graph** | Neo4j | Fraud rings, permissions, social shortest paths | Fast multi-hop traversals without 6-way SQL joins | Flat CRUD records or huge analytics scans |
| **Search Index** | Elasticsearch, OpenSearch | Full-text search, fuzzy typo matching, facets | Inverted indexes, relevance scoring, aggregations | Primary durable source of truth |
| **Columnar OLAP** | ClickHouse, BigQuery, Snowflake | BI dashboards, event analytics, retention funnels | Scans billions of rows/sec via column compression | Single-row low-latency OLTP updates |
| **Object Storage** | Amazon S3, GCS, R2 | Photos, videos, PDFs, backups, Parquet lakes | `99.999999999%` durability, dirt-cheap per GB | Random in-place byte mutations |

## Under the Hood: B-Tree vs LSM-Tree

The single biggest performance divide in modern storage engines is **how they lay out bytes on disk**.

```text title="diagram:storage-engines"
  B-Tree (Postgres / MySQL)                  LSM-Tree (Cassandra / RocksDB)
  Update in place on 4-16 KB pages           Append sequentially to MemTable + WAL
  [Root] ──▶ [Internal] ──▶ [Leaf Pages]     [MemTable] ──▶ [Immutable SSTables] ──▶ Compaction
  Fast predictable reads                     Blazing write throughput
```

| Dimension | B-Tree (PostgreSQL, MySQL InnoDB) | LSM-Tree (Cassandra, RocksDB, LevelDB) |
| --- | --- | --- |
| **Write path** | Modifies fixed-size `4–16 KB` page in place (random I/O + WAL) | Appends sequentially to **WAL** + sorted in-memory **MemTable**, flushes immutable **SSTables** |
| **Read path** | `O(log N)` — typically 3–4 page hops even for 100M rows | Checks MemTable → Bloom filters → potentially multiple SSTables |
| **Write amplification** | Higher (rewrites whole 8 KB page for a 10-byte edit) | Lower on ingest; periodic background **compaction** merges old files |
| **Space amplification** | Possible page fragmentation after deletes | Very tight compression; stale deletes wait for compaction tombstones |
| **Delete behavior** | Marks slot free inside page | Writes a **tombstone** marker (too many tombstones can slow range scans!) |
| **Best workload** | Read-heavy / mixed OLTP | Write-heavy append streams, logs, messaging |

### The Write-Ahead Log (WAL)

Both B-Trees and LSM-Trees guarantee crash durability using a **Write-Ahead Log**:
1. Before modifying any data page or MemTable, append the change sequentially to the WAL and `fsync()` it to disk.
2. If power cuts out mid-operation, restart replays the WAL to recover every committed write — and discards uncommitted partial work.

## Indexing Principles (Beyond "Just Add an Index")

- **Composite indexes obey the Leftmost Prefix Rule:** An index on `(tenant_id, status, created_at)` accelerates queries filtering by `(tenant_id)`, `(tenant_id, status)`, and `(tenant_id, status, created_at)` — **not** queries filtering only by `created_at`.
- **Covering indexes (Index-Only Scans):** Adding payload columns (`INCLUDE (title)`) lets Postgres answer the query straight from the index without touching the main heap table.
- **Cardinality matters:** Indexing a boolean column (`is_active`, 95% true) rarely helps — the planner will choose a full sequential scan anyway.
- **Every index taxes writes:** Each `INSERT`/`UPDATE` must update *every* index on that table. Audit and drop unused indexes regularly!

## ACID, MVCC & Transaction Isolation Levels

- **Atomicity:** All statements commit together or roll back cleanly.
- **Consistency:** Constraints, foreign keys, and invariants stay valid.
- **Isolation:** Concurrent transactions don't corrupt each other's view.
- **Durability:** Committed data survives crashes (`fsync` + replication).

Most modern SQL databases achieve fast non-blocking reads using **MVCC (Multi-Version Concurrency Control)**: writers create a *new row version* tagged with transaction ID rather than locking out readers.

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read | Typical Use |
| --- | --- | --- | --- | --- |
| **Read Uncommitted** | Possible | Possible | Possible | Almost never used |
| **Read Committed** *(Postgres default)* | Prevented | Possible | Possible | General CRUD APIs |
| **Repeatable Read** *(MySQL default)* | Prevented | Prevented | Mostly prevented (depends on engine) | Multi-step consistent reports |
| **Serializable** | Prevented | Prevented | Prevented | Strict financial ledgers / double-entry accounting |

> **Preventing double-booking without Serializable:** Use conditional atomic SQL (`UPDATE inventory SET qty = qty - 1 WHERE sku = $1 AND qty > 0`) or pessimistic row locks (`SELECT ... FOR UPDATE`) for hot contention like ticket drops or wallet debits.

## ACID vs BASE & Polyglot Persistence

- **ACID** guarantees strict correctness across multi-row invariants — essential for money, reservations, and identity.
- **BASE** (**B**asically **A**vailable, **S**oft state, **E**ventual consistency) trades temporary staleness across replicas for extreme write throughput and availability during network partitions.

Most real companies combine both deliberately (**Polyglot Persistence**):
- **PostgreSQL** → core transactional truth (users, orders, billing)
- **Redis** → hot cache, rate limits, ephemeral sessions
- **S3 + CDN** → media blobs, exports, backups
- **OpenSearch** → fuzzy search & faceted filters
- **ClickHouse** → fast analytical rollups over billions of events

> **Rule of thumb:** Start with **PostgreSQL**. With JSONB, partial indexes, partitioning, pgvector, and read replicas, a single well-tuned Postgres cluster covers 90% of startup-to-growth workloads cleanly before specialized stores earn their operational cost.

## Review Questions

1. **Why can a large batch of deletes temporarily *slow down* reads in Cassandra (an LSM-Tree store)?**
   - *Answer:* Deletes write **tombstone** records rather than erasing bytes immediately. Until compaction removes them, range scans must read and filter past thousands of dead tombstones.
2. **You have a table `orders(tenant_id, user_id, created_at)` and run `WHERE user_id = 99 ORDER BY created_at DESC`. Will an index on `(tenant_id, user_id, created_at)` be fast?**
   - *Answer:* No! Because `tenant_id` (the leftmost column) is missing from the `WHERE` clause, the B-Tree cannot seek efficiently. Add `(user_id, created_at)` or include `tenant_id` in the query.
