export const siteConfig = {
  appName: 'system-design',
  homeTitle: 'system-design | one for all',
  description:
    'An open-source system design course with structured Markdown chapters, architecture diagrams, worked capacity math, failure modes, and real-world blueprints.',
  docsRoute: '/docs',
  docsImageRoute: '/og/docs',
  git: {
    user: 'frogwhoeats',
    repo: 'system-design',
    branch: 'main',
  },
  get githubUrl() {
    return `https://github.com/${this.git.user}/${this.git.repo}`;
  },
};

export const COURSE_CATEGORIES = [
  'All',
  'Fundamentals',
  'Scaling',
  'Databases',
  'Messaging',
  'Case Studies',
  'Reference',
] as const;

export const EXPLORE_TOPICS: Array<{ label: string; sub: string; href: string }> = [
  { label: 'DNS & Anycast', sub: '14 min · Foundations', href: '/docs/01-foundations/01-how-the-internet-works' },
  { label: 'HTTP/3 & QUIC', sub: 'Transport internals', href: '/docs/01-foundations/01-how-the-internet-works' },
  { label: 'WebSockets & SSE', sub: 'Real-time patterns', href: '/docs/01-foundations/01-how-the-internet-works' },
  { label: 'QPS & Storage Math', sub: '14 min · Estimation', href: '/docs/01-foundations/02-back-of-the-envelope-estimation' },
  { label: 'SLI / SLO / Error Budget', sub: '13 min · Framework', href: '/docs/01-foundations/03-design-framework' },
  { label: 'L4 vs L7 Load Balancers', sub: '15 min · Scaling', href: '/docs/02-scaling/01-load-balancing-and-api-gateway' },
  { label: 'Consistent Hashing', sub: '14 min · Virtual nodes', href: '/docs/02-scaling/02-consistent-hashing' },
  { label: 'Cache Stampede Fixes', sub: '16 min · Caching', href: '/docs/02-scaling/03-caching-and-cdn' },
  { label: 'CDN Origin Shielding', sub: 'Global edge caching', href: '/docs/02-scaling/03-caching-and-cdn' },
  { label: 'B-Tree vs LSM-Tree', sub: '16 min · Storage', href: '/docs/03-data-and-messaging/01-databases-sql-vs-nosql' },
  { label: 'MVCC & Isolation', sub: 'SQL concurrency', href: '/docs/03-data-and-messaging/01-databases-sql-vs-nosql' },
  { label: 'Horizontal Sharding', sub: '17 min · Databases', href: '/docs/03-data-and-messaging/02-replication-sharding-and-cap' },
  { label: 'CAP & PACELC', sub: 'Distributed theorems', href: '/docs/03-data-and-messaging/02-replication-sharding-and-cap' },
  { label: 'Kafka Partitions', sub: '15 min · Messaging', href: '/docs/03-data-and-messaging/03-message-queues-and-event-driven' },
  { label: 'Transactional Outbox', sub: 'Dual-write solution', href: '/docs/03-data-and-messaging/03-message-queues-and-event-driven' },
  { label: 'Token Bucket & Lua', sub: '16 min · Blueprint', href: '/docs/04-case-studies/01-rate-limiter' },
  { label: 'Base62 & 301 vs 302', sub: '15 min · Blueprint', href: '/docs/04-case-studies/02-url-shortener' },
  { label: 'Snowflake IDs & WSS', sub: '18 min · Blueprint', href: '/docs/04-case-studies/03-chat-system' },
];
