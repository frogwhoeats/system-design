import type { DiagramMeta } from '@/types/course';

export const DIAGRAM_CATALOG: Record<string, DiagramMeta> = {
  'course-roadmap': {
    id: 'course-roadmap',
    title: 'Four-Part System Design Roadmap',
    caption: 'Progress from core networking and math to distributed storage and end-to-end production blueprints.',
    accentLabel: '16 chapters',
  },
  'request-lifecycle': {
    id: 'request-lifecycle',
    title: 'End-to-End HTTP Request Lifecycle',
    caption: 'Every millisecond of latency lives across DNS, TLS handshake, edge cache, load balancing, and origin reads.',
    accentLabel: 'Hot path',
  },
  'latency-scale': {
    id: 'latency-scale',
    title: 'Orders of Magnitude in Latency',
    caption: 'Log-scale comparison showing why eliminating network round trips beats micro-optimizing CPU loops.',
    accentLabel: 'Log scale',
  },
  'design-framework': {
    id: 'design-framework',
    title: 'The 4-Step Design Loop',
    caption: 'Structure a 45-minute architecture review by clarifying constraints before drawing infrastructure boxes.',
    accentLabel: '4 stages',
  },
  'load-balancer': {
    id: 'load-balancer',
    title: 'Horizontal Scaling with Active Health Checks',
    caption: 'An L4/L7 load balancer spreads traffic across healthy stateless replicas and drains failing nodes automatically.',
    accentLabel: 'Active-Active',
  },
  'consistent-hashing': {
    id: 'consistent-hashing',
    title: 'Consistent Hash Ring with Virtual Nodes',
    caption: 'Keys walk clockwise to the next virtual node so adding or removing a server only moves ~K/N keys.',
    accentLabel: '~K / N moves',
  },
  'caching-layers': {
    id: 'caching-layers',
    title: 'Multi-Layer Caching Hierarchy',
    caption: 'Serve the hottest requests as close to the user as possible before ever touching primary disk storage.',
    accentLabel: '5 layers',
  },
  'storage-engines': {
    id: 'storage-engines',
    title: 'B-Tree vs LSM-Tree Storage Engines',
    caption: 'B-Trees optimize predictable page reads; LSM-Trees batch sequential writes via MemTable and SSTables.',
    accentLabel: 'Read vs Write',
  },
  'replication-sharding': {
    id: 'replication-sharding',
    title: 'Leader-Follower Replication Topology',
    caption: 'A single primary serializes writes and streams WAL updates to read replicas for horizontal read scaling.',
    accentLabel: 'WAL stream',
  },
  'message-queue': {
    id: 'message-queue',
    title: 'Partitioned Pub/Sub Event Log',
    caption: 'Multiple independent consumer groups read the same immutable event stream at their own offsets.',
    accentLabel: 'Async decouple',
  },
  'rate-limiter': {
    id: 'rate-limiter',
    title: 'Distributed Gateway Rate Limiter',
    caption: 'Atomic Redis Lua scripts enforce token buckets at the edge before traffic reaches upstream services.',
    accentLabel: 'HTTP 429',
  },
  'url-shortener': {
    id: 'url-shortener',
    title: 'Read-Heavy URL Shortener Blueprint',
    caption: 'Serve 100:1 redirects from Redis/CDN while pushing click analytics asynchronously onto Kafka.',
    accentLabel: '100 : 1 ratio',
  },
  'chat-system': {
    id: 'chat-system',
    title: 'Real-Time WebSocket Chat Architecture',
    caption: 'Stateful gateways hold persistent WSS sockets while Redis tracks user-to-gateway session routing.',
    accentLabel: 'WSS Duplex',
  },
  'news-feed': {
    id: 'news-feed',
    title: 'Hybrid Fan-Out News Feed Pipeline',
    caption: 'Push normal posts into Redis timelines on write; merge celebrity posts on read to prevent write storms.',
    accentLabel: 'Hybrid model',
  },
};
