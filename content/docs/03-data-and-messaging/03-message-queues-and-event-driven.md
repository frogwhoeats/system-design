---
title: "Message Queues & Event-Driven Design"
description: "Decouple slow work, absorb massive traffic spikes, and achieve reliable async processing with task queues, Kafka logs, backpressure, DLQs, and the transactional outbox."
chapter: "09"
part: "Data & Messaging"
track: "curriculum"
category: "Messaging"
level: "Intermediate"
readTime: "15 min"
diagram: "message-queue"
order: 9
---

Whenever a synchronous HTTP endpoint sends emails, generates PDFs, resizes uploaded images, notifies third-party webhooks, or updates search indexes inline, **one sluggish dependency stalls every user thread** and cascades into a site-wide outage. Asynchronous messaging decouples **accepting work** from **performing work**.

## Task Queue vs Pub/Sub Event Log

```text title="diagram:message-queue"
  [Order Service] ──▶ [Topic: orders.created]
                         ├──(Group A)──▶ [Inventory Workers]
                         ├──(Group B)──▶ [Email & SMS Workers]
                         └──(Group C)──▶ [Analytics Pipeline]
```

| Dimension | Point-to-Point Task Queue | Distributed Event Log (Pub/Sub) |
| --- | --- | --- |
| **Examples** | Amazon SQS, RabbitMQ, BullMQ | **Apache Kafka**, Redpanda, Pulsar |
| **Retention** | Deleted once worker `ACK`s message | Immutable log retained on disk for days/weeks/forever |
| **Consumers** | One worker claims each job (competing consumers) | **Every consumer group** gets its own independent copy & offset |
| **Ordering** | Best-effort (SQS FIFO has lower throughput limits) | Strictly ordered **within each partition** |
| **Replayability** | No (gone once processed) | **Yes** — reset consumer offset to reprocess historical events |
| **Best suited for** | Sending emails, image resizing, invoice PDFs, retries | Domain events, CDC streams, audit logs, real-time analytics |

## Inside Kafka: Partitions, Keys & Consumer Groups

Understanding four concepts unlocks 95% of Kafka architecture:
1. **Topic:** A named event stream (e.g., `orders.created`).
2. **Partition:** An append-only ordered log file on disk. A topic with **12 partitions** can scale across up to **12 parallel worker instances** inside one consumer group. (*Having 20 consumers for 12 partitions leaves 8 idle!*)
3. **Partition Key:** Hashing `order_id` ensures every lifecycle event for Order #42 (`created → paid → shipped`) lands on the **same partition** and stays strictly ordered.
4. **Consumer Offset:** A bookmark integer each consumer group commits after processing messages. Lag (`latest_offset - committed_offset`) is your #1 alerting metric!

> **Avoid hot partitions:** Never partition a global firehose by a low-cardinality key (like `country = US`) or a single viral tenant ID. Watch per-partition lag skewed toward one broker.

## Delivery Guarantees & Why Idempotency Is Mandatory

Over an unreliable network, **true exactly-once network delivery is mathematically impossible** — a worker can commit a database write and crash *1 millisecond before* sending the `ACK` back to the broker, causing a retry.

| Guarantee | Behavior | Trade-off | Real-World Use |
| --- | --- | --- | --- |
| **At-most-once** | Fire and forget (ACK before processing) | Fast, zero duplicates, **can drop events** | Click telemetry, debug logs |
| **At-least-once** | Retry until consumer explicitly ACKs | Zero drops, **duplicates will happen** | **Default industry standard** |
| **Effectively-once** | **At-least-once + idempotent consumers** | Safe correctness without distributed 2PC locks | Payments, emails, inventory updates |

### Implementing an Idempotent Consumer

```sql title="idempotent_consumer.sql"
BEGIN;
  -- Fails silently on duplicate event_id because of PRIMARY KEY uniqueness
  INSERT INTO processed_events (event_id, processed_at)
  VALUES ($1, NOW())
  ON CONFLICT (event_id) DO NOTHING;

  -- Check row count: only apply business mutation if insert succeeded
  UPDATE wallets SET balance_cents = balance_cents + $2 WHERE user_id = $3;
COMMIT;
```

## Five Essential Reliability Patterns

1. **Exponential Backoff + Full Jitter:** On transient `5xx`/timeout failures, wait `min(max_delay, base * 2^attempt) * random(0, 1)`. Random jitter prevents 50,000 failed jobs from retrying on the exact same second and re-killing the recovering service.
2. **Dead-Letter Queue (DLQ):** After e.g. `5` failed retries, move poison messages (bad JSON, deleted user FK) to a DLQ with alerting and a one-click replay script — so one bad payload never stalls an entire partition.
3. **Transactional Outbox Pattern (Solving Dual Writes):**
   - *Broken:* `await db.insert(order); await kafka.publish(orderCreated);` — if the app crashes between line 1 and line 2, the database has an order nobody ever heard about!
   - *Fixed:* Insert both `orders` and `outbox_events` inside the **same local SQL transaction**. A tiny relay worker (or **Debezium CDC** tailing Postgres WAL) publishes committed rows to Kafka and marks them sent.
4. **Priority Lanes (Bulkhead Isolation):** Separate urgent user-facing queues (`password-reset-otp`, `payment-receipt`) from slow bulk queues (`weekly-newsletter-10M`) so marketing blasts never delay login codes.
5. **Backpressure & Load Shedding:** Give every queue a clear depth alert and scale workers automatically on **queue age** (*oldest unprocessed message*), not just CPU!

## Event-Driven Pitfalls to Watch

- **Distributed spaghetti:** Chaining 8 async events across 8 services makes debugging failures painfully slow — attach a propagated **`trace_id` / `correlation_id`** header to every message!
- **Large payloads inside brokers:** Keep Kafka messages small (`< 100 KB`). Store giant JSON blobs, PDFs, or videos in **S3** and emit only the S3 key pointer (**Claim Check Pattern**).
- **Schema drift:** Version event contracts (`orders.created.v1`) using **Schema Registry** (Avro/Protobuf/JSON Schema) and forbid breaking field removals.

## Review Questions

1. **You have a Kafka topic with 6 partitions and 10 consumers in the same consumer group, and lag keeps growing. Adding 6 more consumers does nothing — why?**
   - *Answer:* Each partition can be assigned to **at most one consumer per group**. Consumers 7–10 sit completely idle. Either speed up per-message processing, increase the topic's partition count, or offload slow external calls cleanly.
2. **Why is "write to Postgres, then publish to Kafka" unsafe even with retries?**
   - *Answer:* The process can crash, OOM, or lose power after Postgres commits and *before* the Kafka call leaves the process — permanently losing the event. Use the **Transactional Outbox Pattern** (or CDC).
