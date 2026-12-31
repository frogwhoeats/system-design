---
title: "Load Balancing & API Gateway"
description: "Scale stateless tiers horizontally with L4/L7 load balancers, reverse proxies, routing algorithms, health checks, circuit breakers, and zero-downtime draining."
chapter: "04"
part: "Scaling & Traffic"
track: "curriculum"
category: "Scaling"
level: "Beginner"
readTime: "15 min"
diagram: "load-balancer"
badge: "Core"
order: 4
---

Every single application server eventually hits a hardware ceiling — CPU saturation, RAM exhaustion, open file descriptors, or NIC throughput. **Horizontal scaling** runs many identical servers behind a **load balancer** so traffic distributes smoothly and no single machine crash takes down your service.

## Vertical vs Horizontal Scaling

| Dimension | Vertical Scaling (Scale Up) | Horizontal Scaling (Scale Out) |
| --- | --- | --- |
| **Mechanism** | Upgrade to larger CPU, RAM, NVMe instance | Add more commodity instances behind a load balancer |
| **Code impact** | Zero changes | Requires **stateless** workers & externalized state |
| **Fault tolerance** | **Single point of failure** | Graceful degradation — losing 1 of 10 keeps 90% capacity |
| **Cost curve** | Super-linear at top end (huge boxes cost disproportionally more) | Near-linear + autoscales down at night |
| **Sweet spot** | Early startups, databases before sharding, low-latency caches | Web APIs, workers, streaming gateways, search clusters |

> **The Statelessness Rule:** Never store user sessions, uploaded files, rate counters, or carts on a server's local disk or heap. Store sessions in signed JWTs or Redis, files in S3, and durable state in your database so *any* replica can serve *any* request.

## L4 vs L7 Load Balancing

```text title="diagram:load-balancer"
  [Users] ──▶ [DNS / Anycast] ──▶ [Load Balancer (L4/L7)]
                                      ├──▶ [API Server A]  (healthy)
                                      ├──▶ [API Server B]  (healthy)
                                      └──x [API Server C]  (unhealthy - drained)
```

| Layer | Protocol Scope | Routing Decisions Based On | Throughput | Limitations |
| --- | --- | --- | --- | --- |
| **Layer 4 (Transport)** | TCP / UDP | Destination IP, source IP, ports | Ultra-high (minimal memory & CPU) | Cannot inspect URLs, headers, cookies, or JSON; cannot terminate HTTP nicely |
| **Layer 7 (Application)** | HTTP/1.1, HTTP/2, HTTP/3, gRPC | URL path (`/api/search`), host, headers, JWT claims, cookies | High (terminates TLS, buffers HTTP) | Higher CPU cost than L4 |

**How real clouds combine them:** At massive scale, an **L4 network load balancer** (often hardware ASICs or eBPF/Maglev) spreads raw packet volume across a fleet of **L7 reverse proxies / API gateways** (Envoy, NGINX, HAProxy, ALB) that handle TLS, smart routing, retries, and observability.

## Routing Algorithms Deep Dive

| Algorithm | How It Picks a Backend | Best When | Watch Out For |
| --- | --- | --- | --- |
| **Round Robin** | `A → B → C → A` sequentially | Identical machines, uniform fast requests | Ignores slow requests piling up on one node |
| **Weighted Round Robin** | Higher weight gets more requests | Mixing old and new instance sizes during migrations | Manual weights drift if workloads change |
| **Least Connections** | Picks node with fewest active in-flight calls | Variable latencies (exports, heavy queries, streaming) | Newly booted cold nodes can get flooded before ramping |
| **Power of Two Choices (P2C)** | Samples 2 random nodes, picks the less loaded one | Large fleets (`50+` proxies) with zero central coordination | Near-optimal balance with tiny state! |
| **IP / Consistent Hash** | Deterministic hash of client IP or `tenant_id` | Warm local caches, sticky WebSockets | Hot enterprise IP can overload one node |

> **Why P2C beats global Least Connections at scale:** When 20 independent load balancers all pick the single global minimum node simultaneously, they all stampede onto the same fresh server. **Power of Two Choices** eliminates this herd effect mathematically!

## API Gateway vs Reverse Proxy vs Service Mesh

- **Reverse Proxy (NGINX / Caddy):** Sits in front of servers for TLS termination, gzip/brotli compression, static caching, and request buffering.
- **API Gateway (Kong / Envoy Gateway / AWS API Gateway):** Adds business-edge policy: JWT/OAuth validation, per-tenant rate limiting, request transformation, versioning (`/v1` vs `/v2`), canary traffic splitting (`95%` stable / `5%` canary), and centralized audit logging.
- **Service Mesh (Istio / Linkerd):** Sidecar proxies placed beside *every internal microservice* to enforce mutual TLS (mTLS), automatic retries with budgets, distributed tracing, and zero-trust service auth without duplicating code in every language.

## Health Checks & Zero-Downtime Deploys

Separate health probes into **two distinct endpoints**:
- **Liveness (`/livez`):** *"Is this process deadlocked or out of memory?"* Keep it lightweight (do **not** check the database here — otherwise a DB blip causes Kubernetes to kill-loop every healthy API pod at once!).
- **Readiness (`/readyz`):** *"Can this instance safely accept user traffic right now?"* Verify warm caches, loaded configs, and local DB pool availability. Failing `/readyz` removes the pod from rotation without restarting it.

**Graceful shutdown sequence (zero dropped requests):**
1. Pod receives `SIGTERM`.
2. Immediately flip `/readyz` to `503` so the load balancer stops sending new connections.
3. Wait `5–10s` for endpoint propagation while continuing to serve **in-flight requests**.
4. Drain pools and exit cleanly with code `0`.

## Resilience at the Edge: Circuit Breakers & Retry Budgets

If downstream service **Payments** degrades, naive retries multiply traffic by `3×–5×` and lock up all gateway threads — turning a partial outage into a total meltdown.
- **Circuit Breaker:** Tracks error rate over a rolling window.
  - **Closed** (normal) → error rate exceeds threshold (e.g., `50%` over 20s) → **Open** (fail fast immediately with fallback/503) → after cooldown → **Half-Open** (let a tiny probe through to test recovery).
- **Retry Budgets:** Cap retries across the fleet at `10%–20%` of total traffic so outages never trigger infinite retry amplification storms.

## Failure Modes & Mitigations

- **Load balancer SPOF:** Deploy active-active LBs across multiple Availability Zones behind DNS health checks or Anycast BGP failover.
- **Thundering herd on cold restart:** Use **slow-start / warm-up mode** on the load balancer (gradually ramp traffic from `10%` to `100%` over 30–60s).
- **Slowloris / slow-client attacks:** Terminate TLS and buffer slow HTTP request bodies at the L7 proxy so slow mobile clients never hold backend worker threads open.

## Review Questions

1. **Why is checking PostgreSQL health inside a Kubernetes `/livez` probe dangerous?**
   - *Answer:* A brief database slowdown makes every API pod fail liveness simultaneously, triggering a cascading restart storm that extends the outage long after the database recovers. Put dependency checks on `/readyz`, not `/livez`.
2. **A fleet of 10 load balancers uses global Least Connections and notices sudden spikes on newly launched pods. What fixes it?**
   - *Answer:* Switch to **Power of Two Choices (P2C)** combined with a **30–60s slow-start ramp** so fresh pods warm caches and JIT code before taking full load.
