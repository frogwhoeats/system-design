---
title: "The 4-Step Design Framework"
description: "Turn vague architecture prompts into structured, trade-off-driven engineering designs using requirements, SLOs, math, blueprints, and failure analysis."
chapter: "03"
part: "Foundations"
track: "curriculum"
category: "Fundamentals"
level: "Beginner"
readTime: "13 min"
diagram: "design-framework"
order: 3
---

Whether you are leading a real RFC review at work or walking through a 45-minute system design interview, diving straight into drawing microservices is the fastest way to solve the wrong problem. Senior engineers stay calm by following a predictable four-step loop.

```text title="diagram:design-framework"
  [1. Requirements] ──▶ [2. Estimates] ──▶ [3. High-Level Design] ──▶ [4. Deep Dives]
    5 min                 5 min              15 min                     15-20 min
    Scope & SLOs          QPS & storage      API + Data + Core flow     Bottlenecks & failure
```

## Step 1: Clarify Scope & Non-Functional Requirements (5 min)

Every ambitious system has 20 possible features — pick the **3–4 core user journeys** that actually drive architecture, and explicitly declare what is *out of scope* (e.g., billing, admin UI, ML ranking v2).

### Functional vs Non-Functional Requirements

- **Functional (What it does):** *"Users can shorten a URL, follow a short link, view click counts, and delete links."*
- **Non-Functional (How well it must run):**
  - **Scale:** `100M` MAU, peak QPS, total data retention.
  - **Latency targets:** e.g., p95 `< 50 ms`, p99 `< 150 ms` for reads.
  - **Availability:** Three nines (`99.9%`) or four nines (`99.99%`)?
  - **Consistency:** Strong (payments, seat reservations) vs eventual (likes, view counters, feeds)?
  - **Durability & Compliance:** Zero data loss RPO? GDPR deletion in 30 days? Regional data residency?

### Availability "Nines" & Downtime Budgets

| Availability | Max Downtime / Year | Max Downtime / Month | Max Downtime / Week | Typical Systems |
| --- | --- | --- | --- | --- |
| **99%** | `3.65 days` | `7.31 hours` | `1.68 hours` | Internal tools, batch reports |
| **99.9%** | `8.77 hours` | `43.8 minutes` | `10.1 minutes` | Standard SaaS & content apps |
| **99.95%** | `4.38 hours` | `21.9 minutes` | `5.04 minutes` | Commercial B2B APIs |
| **99.99%** | `52.6 minutes` | `4.38 minutes` | `1.01 minutes` | Payments, auth, checkout |
| **99.999%** | `5.26 minutes` | `26.3 seconds` | `6.05 seconds` | Global DNS, telecom, core cloud control planes |

> **Chaining dependencies hurts availability:** If a request calls **two** independent `99.9%` services serially, combined availability drops to `0.999 × 0.999 = 99.8%`! Running **five** serial `99.9%` calls yields `99.5%` (~3.6 hours downtime/month). Redundancy (`1 - 0.001² = 99.9999%`) and **graceful fallbacks** protect you.

### SLI, SLO, SLA & Error Budgets

- **SLI (Service Level Indicator):** A precise ratio measuring user happiness — e.g., *(good `GET /feed` requests under 200 ms with status < 500) ÷ (total valid requests)*.
- **SLO (Service Level Objective):** The internal target — e.g., *99.9% over a rolling 30-day window*.
- **Error Budget:** `100% - SLO`. For `99.9%`, you have **43.8 minutes** (or `0.1%` failed requests) to spend on releases and experiments. When the budget burns fast, **pause feature launches** and fix reliability.
- **SLA (Service Level Agreement):** The legally binding customer contract (usually looser than the SLO, e.g., `99.5%`, giving engineering early warning before penalties trigger).

## Step 2: Estimate Scale & Shape (5 min)

Keep it focused — only compute numbers that actually influence your design:
- Peak **read & write QPS** (reveals read:write ratio)
- **3–5 year storage** (reveals single DB vs sharded vs S3)
- **Hot working set** in RAM (sizes Redis)
- **Ingress/egress bandwidth** (reveals CDN & object storage needs)

## Step 3: High-Level Design (15 min)

Connect the entire happy path end-to-end *before* perfecting any single box:

1. **API Contract:** List 3–5 concrete endpoints, status codes, pagination (`cursor` vs `offset`), and **idempotency keys** (`Idempotency-Key` header on `POST` mutations so safe client retries never double-charge or duplicate records).
2. **Core Data Model:** Sketch tables/collections, primary keys, and indexes matched directly to your top queries.
3. **Architecture Diagram:** Client → CDN / Edge → API Gateway / LB → Stateless Services → Caches / Databases / Async Queues. Walk one **write request** and one **read request** step-by-step across the arrows to catch missing pieces early.

## Step 4: Deep Dives & Failure Analysis (15–20 min)

Pick the **2–3 highest-risk areas** rather than reading a checklist of buzzwords:

- **Single points of failure (SPOFs):** What happens if one container, one AZ, one Redis primary, or one region dies?
- **Data skew & hotspots:** What happens when one celebrity posts, or 100k shoppers click the exact same item at midnight?
- **Concurrency & races:** Can two users book the last seat, claim the same username, or bypass a rate limit simultaneously?
- **Backpressure & load shedding:** When traffic jumps `5×`, which non-critical features degrade gracefully (e.g., disable recommendations, serve cached catalog) so checkout stays up?
- **Observability:** Golden signals — **Latency**, **Traffic**, **Errors**, **Saturation** — plus distributed tracing (`trace_id`) across async hops.

> **The Senior Trade-Off Formula:** Always articulate major decisions in one crisp sentence: *"I chose **X** over **Y** because constraint **Z** dominates here; the main downside is **W**, which we mitigate by **M**."*
>
> Example: *"I chose **async replication** over **sync** because low write latency across continents matters more than zero-lag reads; the downside is brief staleness after writes, which we mitigate by routing a user's reads to the primary for 3 seconds after they edit."*

## Anti-Patterns to Avoid

- **Premature microservices:** Starting with 12 services before identifying clear domain boundaries or team ownership adds distributed network latency and debugging nightmares for zero benefit.
- **Silent assumptions:** Never assume "all data fits in RAM" or "every user has fast fiber" without stating it aloud and validating.
- **Drawing boxes without labeling data flow:** An arrow without a protocol, direction, or sync/async label hides where failures and retries actually happen.

## Review Questions

1. **You need `99.99%` availability for checkout. What is your monthly downtime budget, and why should your internal SLO be stricter than your customer SLA?**
   - *Answer:* `99.99%` allows only **4.38 minutes/month**. A stricter internal SLO alerts engineers and slows risky rollouts *before* a breach triggers contractual SLA penalties.
2. **If a payment API times out on the client side, how do you safely retry without risking a double charge?**
   - *Answer:* Send a client-generated UUID in an `Idempotency-Key` header. The server stores the key alongside the transaction result inside the same DB transaction and returns the saved outcome on repeat calls.
