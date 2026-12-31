---
title: "Design a Real-Time Chat System"
description: "Architect 1:1 and group messaging with stateful WebSocket gateways, Redis session registries, Snowflake IDs, ScyllaDB schemas, offline sync, read receipts, and presence."
chapter: "12"
part: "Blueprints"
track: "blueprints"
category: "Case Studies"
level: "Advanced"
readTime: "18 min"
diagram: "chat-system"
badge: "NEW"
isNew: true
order: 12
---

Unlike stateless REST APIs, a global chat platform maintains **tens of millions of persistent, bidirectional connections** over flaky mobile networks while guaranteeing ordered, durable delivery, multi-device sync, offline push notifications, and real-time presence.

## 1. Requirements & Scale

- **Functional:**
  - 1:1 messaging and group chats (up to `500` members per group).
  - Persistent message history, offline delivery via push notifications (APNs / FCM), and multi-device sync.
  - Delivery/read receipts (`sent → delivered → read`) and online/last-seen presence.
  - Image/file sharing (up to `50 MB`).
- **Non-Functional:**
  - **`50M` DAU**, sending ~`40` messages/day → **`2B` messages/day** (`~23,000 writes/sec` avg, **`~70,000 peak`**).
  - **Low latency:** `< 150 ms` p99 delivery when both users are online.
  - **Durability & ordering:** Zero lost messages; consistent per-conversation order.
  - **Size math:** `2B × 200 B = 400 GB/day` → **`~146 TB / year`** (text only — media lives in S3 + CDN via pre-signed upload URLs!).

## 2. High-Level Architecture

```text title="diagram:chat-system"
  [Alice App] ◀──WSS──▶ [Chat Gateway A] ──▶ [Message Service] ──▶ [ScyllaDB / Cassandra]
                              │                      │
                     [Session Registry (Redis)]      ├──(offline)──▶ [Push Service (APNs/FCM)]
                              │                      ▼
  [Bob App]   ◀──WSS──▶ [Chat Gateway B] ◀───────────┘
```

### Clean Separation of Stateful vs Stateless Tiers

1. **Stateful Chat Gateways:** Hold open `WSS` (WebSocket over TLS) sockets *only* — minimal CPU/memory per socket (~`20–40 KB` buffer). At `100,000` concurrent connections per tuned Linux server, `50M` concurrent users require **`~500` gateway nodes**.
2. **Session Registry (Redis Cluster):** Maps `user_id → list of (device_id, gateway_node_id)` so multi-device users (phone + laptop + web) receive every frame on every active socket.
3. **Stateless Message & Group Services:** Persist messages, enforce membership ACLs, trigger fan-out, and dispatch offline push notifications.
4. **Media Path (Bypass Gateways Completely!):** Request a pre-signed **S3 PUT URL**, upload directly from mobile to S3, then send only the tiny `media_url` + thumbnail hash over WebSocket.

## 3. Data Model & Why Wide-Column Storage Wins

Chat traffic is **massively append-heavy**, with 95% of reads asking one exact query: *"Give me the latest 50 messages in `conversation_id`, older than cursor `message_id`."* That maps natively to **ScyllaDB / Apache Cassandra** (LSM-Tree, linear sharding):

```sql title="messages_schema.sql"
CREATE TABLE messages_by_conversation (
  conversation_id  BIGINT,
  bucket           INT,       -- e.g., YYYYMM to bound partition size (< 100 MB)
  message_id       BIGINT,    -- 64-bit time-sortable Snowflake ID
  sender_id        BIGINT,
  body             TEXT,
  media_key        TEXT,
  PRIMARY KEY ((conversation_id, bucket), message_id)
) WITH CLUSTERING ORDER BY (message_id DESC);

CREATE TABLE inbox_by_user (
  user_id          BIGINT,
  conversation_id  BIGINT,
  last_message_id  BIGINT,
  unread_count     INT,
  PRIMARY KEY (user_id, conversation_id)
);
```

> **Why add `bucket` (`YYYYMM`) to the partition key?** A super-active 500-person group chat running for 5 years can accumulate millions of rows inside one Cassandra partition — slowing compactions and repairs. Bucketing by month keeps every single partition tight and fast!

## 4. Message Ordering & Snowflake IDs

Never rely on client phone clocks (they drift forward/backward by minutes!) or a single SQL `AUTO_INCREMENT` primary key (becomes a global write bottleneck).

Generate **64-bit Snowflake IDs** independently on every Message Service node:
- **`1 bit`** unused sign bit
- **`41 bits`** millisecond timestamp (`~69 years` of runway)
- **`10 bits`** worker / datacenter ID (`1,024` parallel generators)
- **`12 bits`** per-millisecond sequence counter (`4,096 IDs/ms` per worker!)

Properties: **globally unique**, **zero coordination**, **k-sorted by time**, and compact **`8 bytes`**.

## 5. End-to-End Reliability: ACKs, Deduplication & Offline Sync

1. Client attaches a **client-generated UUID (`client_msg_id`)** and shows the message with a single "sending" indicator.
2. Message Service writes to ScyllaDB, deduplicates repeats by `client_msg_id`, sends **`ACK` with final `message_id`** back to Alice (switches icon to *Sent*).
3. Message Service looks up Bob's active devices in Redis:
   - **Online:** Pushes frame to Bob's Chat Gateway(s). Bob's app replies `DELIVERED` when rendered (switches icon to *Delivered*).
   - **Offline:** Enqueues notification job to **Kafka → Push Service (APNs/FCM)**.
4. **Reconnect Sync:** Each client remembers its `last_synced_message_id`. After losing signal in a subway tunnel, it reconnects and fetches `WHERE message_id > last_synced_message_id` — seamlessly filling every missed message without duplicates.

## 6. Scaling Group Chats & Presence Safely

- **Small-to-medium groups (`<= 500` members):** Fan-out on send — look up online members' gateways and deliver asynchronously via Kafka workers. For huge broadcast channels (`100K+` subscribers), switch to **pub/sub channel routing** on the gateways so one broadcast frame serves thousands of sockets attached to the same server!
- **Presence ("Online / Last Seen") without write storms:**
  - Heartbeat every `25s` refreshing a Redis TTL key (`EXPIRE presence:u42 45`).
  - **Never** broadcast status changes to all 5,000 friends on every reconnect! Use **lazy pub/sub** only for contacts currently visible inside the user's open chat list, plus debounce flapping mobile connections by `10–15s`.

## Review Questions

1. **A user disconnects abruptly when their subway enters a tunnel — TCP `FIN` never arrives. How does the server detect they went offline?**
   - *Answer:* Application-level **ping/pong heartbeats** (`~25s`) paired with a Redis TTL (`~45s`). When heartbeats stop arriving, the TTL expires automatically and the gateway closes the half-open socket.
2. **Why should media files never pass through the stateful Chat Gateway?**
   - *Answer:* Large binary uploads saturate socket buffers and RAM on nodes holding 100K tiny chat connections, causing message latency spikes for everyone else on that box. Always upload straight to S3 using pre-signed URLs.
