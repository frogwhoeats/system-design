---
title: "Consistent Hashing"
description: "Prevent catastrophic cache misses and rebalancing storms when nodes join or leave using hash rings, virtual nodes, bounded load, and rendezvous hashing."
chapter: "05"
part: "Scaling & Traffic"
track: "curriculum"
category: "Scaling"
level: "Intermediate"
readTime: "14 min"
diagram: "consistent-hashing"
order: 5
---

When you shard a distributed cache, database, or routing tier across `N` servers, the naive formula `server = hash(key) % N` works smoothly — until **one single node crashes** or you scale from `4` servers to `5` during a traffic spike.

## The Rehashing Disaster

Suppose you store `1,000,000` cached user profiles across **4 Redis nodes** (`N = 4`) using `hash(key) % 4`:

| Key Hash | `hash % 4` (Before) | `hash % 3` (1 Node Crashes) | Outcome |
| --- | --- | --- | --- |
| `10` | Server `2` | Server `1` | **MISS — Moved!** |
| `12` | Server `0` | Server `0` | Hit |
| `15` | Server `3` | Server `0` | **MISS — Moved!** |
| `21` | Server `1` | Server `0` | **MISS — Moved!** |
| `22` | Server `2` | Server `1` | **MISS — Moved!** |

With `N` changing by just `1`, **roughly `75%`–`90%` of all keys remap simultaneously**. Every request suddenly misses the cache and slams your primary database in a catastrophic **thundering herd**.

## How a Consistent Hash Ring Works

Instead of dividing by `N`, map both **servers** and **keys** onto the same fixed circular integer space (`0` to `2^32 - 1`), forming a closed ring.

```text title="diagram:consistent-hashing"
             0 / 2^32
          [Server A]
         ╱          ╲
   key:42            key:101 ──▶ clockwise to [Server B]
       ╲              ╱
     [Server D] ── [Server C]
```

**Lookup algorithm (`O(log V)` using binary search on a sorted array of ring positions):**
1. Hash the key: `pos = hash(key) mod 2^32` (use a fast, non-cryptographic uniform hash like **MurmurHash3** or **xxHash**).
2. Walk **clockwise** until you reach the first server position `>= pos` (wrapping around past `2^32 - 1` back to `0`).

**What happens when topology changes?**
- **Adding Server X between A and B:** *Only* keys falling in the arc `(A, X]` shift from **B → X**. Servers C and D are completely untouched!
- **Removing Server B:** *Only* keys owned by B shift clockwise to C.
- **Total keys remapped:** On average **`~K / N`**, the mathematical minimum possible!

## Virtual Nodes (Vnodes) Solve Distribution Skew

With only 3 or 4 physical servers placed randomly on a circle, pure chance produces massive imbalance — one server can easily own **55%** of the ring while another owns **8%**. Even worse, when a node crashes, its *single* clockwise neighbor absorbs 100% of its dead load and topples over in a domino cascade.

**Fix:** Represent each physical server as **`100` to `200` virtual nodes** distributed around the ring:
- `hash("node-A#0")`, `hash("node-A#1")`, …, `hash("node-A#149")`
- All 150 tokens point back to physical machine **Node A**.

| Property | Without Vnodes | With 150 Vnodes / Server |
| --- | --- | --- |
| **Load standard deviation** | `~35% – 55%` skew | **`< 5% – 8%`** skew |
| **Failover blast radius** | 100% lands on 1 neighbor | Spread evenly across **all** surviving nodes |
| **Heterogeneous hardware** | Cannot weight cleanly | Double RAM machine simply gets `2×` vnodes (e.g., `300`) |
| **Memory overhead** | Tiny | Tiny (`10` nodes × `150` = `1,500` sorted integers ≈ 24 KB!) |

## Beyond Basic Rings: Two Production Upgrades

1. **Consistent Hashing with Bounded Load:** Even on a balanced ring, a *single viral key* can overload the node owning it. Set a cap factor `c` (e.g., `1.25 × average load`). If the first clockwise node is already at cap, walk to the next healthy node! (Used by Google Maglev, Vimeo, and HAProxy.)
2. **Rendezvous Hashing (Highest Random Weight):** Instead of a ring, compute `score(node) = hash(key + node)` for every server and pick the highest score. Zero vnodes needed, minimal key movement (`~K / N`), super simple — ideal when cluster size `N` is modest (`< 200` servers).

## Replication on the Ring (Dynamo / Cassandra Style)

To store **`R = 3` durable replicas** of a key on a hash ring:
- Walk clockwise starting from `hash(key)` and pick the first **3 *distinct physical* servers** (skipping duplicate vnodes belonging to the same physical machine — and in multi-AZ setups, skip nodes in the same **rack / Availability Zone**!).

## Real-World Systems Using Consistent Hashing

| System | Hashing Strategy | Practical Twist |
| --- | --- | --- |
| **Apache Cassandra / ScyllaDB** | Token ring with vnodes (default 16–256) | Places replicas across distinct racks/datacenters |
| **Amazon DynamoDB** | Partition ring + virtual nodes | Adds automated split/merge for hot partitions |
| **Redis Cluster** | Fixed **`16,384` hash slots** | Hash tags (`{user:42}:profile`) force related keys onto one shard |
| **CDNs & Video Edges** | Consistent hash + bounded load | Maximizes edge cache hit ratio without tipping hot PoPs |
| **Envoy / NGINX Upstreams** | Maglev / Ring Hash | Keeps sticky gRPC/cache locality across stateless pods |

## Review Questions

1. **Why do you pick a hash function like MurmurHash3 or xxHash instead of SHA-256 for a hash ring?**
   - *Answer:* Ring routing sits on the hot path of every single request. You need fast, uniform avalanche distribution — not cryptographic collision resistance, which burns 5×–10× more CPU.
2. **If you store 3 replicas on a ring with vnodes, what bug happens if you just pick the next 3 clockwise vnodes?**
   - *Answer:* Two or all three consecutive vnodes might belong to the **same physical server** (or same Availability Zone), leaving you with fake redundancy that dies on a single outage! Always walk until you find 3 distinct failure domains.
