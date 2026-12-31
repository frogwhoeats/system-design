---
title: "How the Internet Works"
description: "Trace a request from browser URL bar through DNS, Anycast, TCP, TLS 1.3, HTTP/1.1–HTTP/3, reverse proxies, and real-time transports."
chapter: "01"
part: "Foundations"
track: "curriculum"
category: "Fundamentals"
level: "Beginner"
readTime: "14 min"
diagram: "request-lifecycle"
badge: "Must read"
popular: true
order: 1
---

Before you can scale a service across continents, you need a crisp mental model of every hop a single request makes from a user's thumb to your database disk and back. Most real-world "slow API" bugs live inside network round trips, misconfigured connection pools, or poor protocol choices — not application CPU loops.

## Life of a Single HTTP Request

When a user opens `https://api.example.com/v1/feed`, the client runs through a strict sequence before your backend sees a single byte.

```text title="diagram:request-lifecycle"
  [Client Browser]
     │  1. DNS lookup (UDP/53) ──▶ [DNS Resolver] ──▶ IP: 203.0.113.42
     │  2. TCP 3-way handshake + TLS 1.3 (1-2 RTT)
     ▼
  [CDN Edge PoP] ──(cache hit)──▶ immediate response (~15 ms)
     │  (cache miss)
     ▼
  [Load Balancer] ──▶ [App Server] ──▶ [Cache (Redis)] / [Database (Postgres)]
```

### 1. Hierarchical DNS Resolution

DNS translates human hostnames into IP addresses using a layered cache:
1. **Browser & OS cache** (instant, < 1 ms).
2. **Recursive resolver** (ISP, `1.1.1.1`, or `8.8.8.8`) — checks its cache first.
3. **Root → TLD (`.com`) → Authoritative nameserver** for `example.com` if uncached.

Key DNS design levers:
- **TTL (Time to Live):** A `60s` TTL lets you fail over traffic quickly during an outage, while a `3600s` TTL cuts DNS query volume and lookup latency.
- **GeoDNS / Latency-based routing:** Returns the IP address of the region physically closest to the resolver.
- **Anycast BGP:** Multiple global edge locations announce the *exact same IP address*; internet routers automatically send packets to the topologically nearest Point of Presence (PoP) — how Cloudflare and major CDNs achieve global low latency and absorb DDoS floods.

### 2. TCP Handshake & Congestion Control

TCP sets up a reliable, ordered byte stream via a **3-way handshake** (`SYN` → `SYN-ACK` → `ACK`, costing **1 RTT**). Two details matter at scale:
- **Slow start:** Fresh TCP connections start with a small congestion window (`initcwnd`, typically 10 packets ≈ 14 KB) and ramp up over multiple RTTs. Reusing warm connections via **keep-alive** avoids paying this tax repeatedly.
- **TIME_WAIT & ephemeral ports:** Closing thousands of short-lived backend connections per second exhausts ephemeral ports (`~28k–60k` per IP). Always pool HTTP/DB connections between internal services!

### 3. TLS 1.3 Encryption

**TLS 1.2** took 2 full RTTs to finish key exchange. **TLS 1.3** cuts that to **1 RTT** (and supports **0-RTT session resumption** for repeat clients, though 0-RTT is vulnerable to replay attacks so only allow it on idempotent `GET` requests).

### 4. Connection Routing to Origin

- Cacheable assets and public responses return immediately from the **CDN Edge PoP** (~10–25 ms).
- Dynamic misses travel over pre-warmed long-lived backbone connections to your **load balancer**, **API server**, **Redis cache**, and **PostgreSQL primary**.

## Evolution of HTTP: 1.1 → 2 → 3

| Feature | HTTP/1.1 | HTTP/2 | HTTP/3 (QUIC) |
| --- | --- | --- | --- |
| **Transport** | TCP | TCP | **UDP** (via QUIC) |
| **Multiplexing** | No (6–8 parallel TCP connections per domain) | Yes (many streams on 1 TCP socket) | Yes (independent encrypted streams) |
| **Header compression** | None (repeated plain text) | HPACK binary framing | QPACK (safe out-of-order) |
| **Head-of-line blocking** | HTTP-level + TCP-level | **TCP-level only** (1 lost packet stalls all streams) | **Eliminated** across streams |
| **Handshake latency** | 1 RTT (TCP) + 1–2 RTT (TLS) | 1 RTT (TCP) + 1 RTT (TLS 1.3) | **1 RTT combined** (0-RTT resume) |
| **Mobile roaming** | Drops when switching Wi-Fi ↔ 5G | Drops on IP change | **Connection IDs** survive IP switches seamlessly |

> **Why mobile apps love HTTP/3:** When a phone walks out of an office and flips from Wi-Fi to cellular, TCP breaks immediately because the source IP changed. QUIC identifies sessions by a random **Connection ID**, keeping streams alive without re-handshaking.

## TCP vs UDP in Practice

| Dimension | TCP | UDP |
| --- | --- | --- |
| **Reliability** | Guaranteed delivery with ACKs, sequence numbers & retries | Best-effort; lost packets are not retransmitted automatically |
| **Ordering** | Strictly ordered byte stream | Unordered datagrams |
| **Header overhead** | 20–60 bytes | **8 bytes** |
| **Congestion / flow control** | Built into OS kernel | Application-controlled (e.g., QUIC / WebRTC) |
| **Best suited for** | REST/gRPC APIs, DB queries, file downloads, email | Live video/voice (WebRTC), multiplayer games, DNS, HTTP/3 |

## Choosing a Real-Time Communication Protocol

Standard request/response HTTP wastes bandwidth when updates happen unpredictably on the server. Pick the simplest pattern that matches your **directionality** and **proxy constraints**:

| Pattern | Direction | Connection Model | Proxy / LB Friction | Best Use Case |
| --- | --- | --- | --- | --- |
| **Short Polling** | Client → Server every *N* s | New HTTP call per interval | Zero | Admin status widgets updating every 15–60s |
| **Long Polling** | Server holds request open | Re-issued after each event | Low (watch idle timeouts) | Legacy fallback networks |
| **Server-Sent Events (SSE)** | **Server → Client** | Persistent `text/event-stream` over HTTP | Very low (works great on HTTP/2) | AI token streaming, live scores, order status, notifications |
| **WebSockets** | **Client ↔ Server** | HTTP `Upgrade: websocket` → full duplex | Medium (needs sticky routing & heartbeats) | Real-time chat, collaborative editors, multiplayer state |
| **WebRTC** | Peer ↔ Peer (or SFU) | UDP SRTP / DTLS | High (requires STUN/TURN for NAT) | Video conferencing, screen sharing, low-latency voice |

### Worked Example: Food-Delivery Tracking + Rider Chat

- **Map location updates (every 3s):** Data flows strictly server → customer. Use **SSE** over HTTP/2 — automatic browser reconnection via `Last-Event-ID`, easy auth cookies/headers, zero custom framing protocol.
- **In-order customer ↔ rider chat:** Messages, read receipts, and typing indicators flow heavily both ways. Upgrade **only** the chat endpoint to **WebSockets**.

## API Styles: REST vs GraphQL vs gRPC

| Style | Payload | Contract | Ideal Boundary | Watch Out For |
| --- | --- | --- | --- | --- |
| **REST + JSON** | Text JSON | OpenAPI (optional) | Public APIs, browsers, third-party webhooks | Over-fetching / under-fetching across nested resources |
| **GraphQL** | Text JSON | Strict schema | Complex mobile/web BFFs combining many entities | **N+1 query storms**, hard HTTP caching, query-depth DoS |
| **gRPC** | Binary Protobuf | Strict `.proto` IDL | Internal **service-to-service** calls & streaming | Harder manual debugging, limited direct browser support |

## Failure Modes & Debugging Checklist

- **DNS outage / slow TTL failover:** Keep health-checked multi-region records and avoid overly aggressive TTLs unless you control caching resolvers.
- **TLS certificate expiry:** Automate ACME renewal and alert at `30`, `14`, and `7` days remaining.
- **Connection pool exhaustion:** Set explicit connect timeout (`~1–2s`), read timeout (`~3–10s`), and keep-alive limits so one slow upstream never locks every worker thread.
- **Missing keep-alive behind NAT/LB:** Configure server idle timeout *slightly longer* than the load balancer's idle timeout (e.g., LB `60s`, app `65s`) to prevent sporadic `502 Bad Gateway` races.

## Review Questions

1. **Why does placing a CDN in front of an API help even for dynamic, uncacheable requests?**
   - *Answer:* The CDN terminates TCP and TLS close to the user (saving cross-continent handshake RTTs) and forwards traffic over persistent, congestion-tuned backbone connections to your origin.
2. **When should you pick SSE over WebSockets?**
   - *Answer:* Whenever communication is overwhelmingly server → client (like LLM streaming or dashboards). SSE reuses standard HTTP/2 multiplexing, auth, compression, and auto-reconnect semantics with far lower operational overhead.
3. **Why is 0-RTT TLS resumption unsafe for `POST /payments`?**
   - *Answer:* An attacker who intercepts the first-flight encrypted packet can replay it before the server finishes freshness checks. Restrict 0-RTT strictly to idempotent read endpoints.
