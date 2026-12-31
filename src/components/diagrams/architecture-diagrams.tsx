import React from 'react';
export { DIAGRAM_CATALOG } from '@/components/diagrams/catalog';

interface SvgProps {
  compact?: boolean;
}

function NodeBox({
  x,
  y,
  w,
  h,
  label,
  sub,
  accent = false,
  muted = false,
  dashed = false,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  label: string;
  sub?: string;
  accent?: boolean;
  muted?: boolean;
  dashed?: boolean;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={accent ? '#fff5f7' : muted ? '#f7f7f7' : '#ffffff'}
        stroke={accent ? '#ff385c' : muted ? '#dddddd' : '#222222'}
        strokeWidth={accent ? 1.8 : 1.25}
        strokeDasharray={dashed ? '5 4' : undefined}
      />
      <text
        x={x + w / 2}
        y={sub ? y + h / 2 - 4 : y + h / 2 + 4}
        textAnchor="middle"
        fill={accent ? '#e00b41' : '#222222'}
        fontSize={sub ? 12.5 : 12}
        fontWeight={600}
      >
        {label}
      </text>
      {sub && (
        <text
          x={x + w / 2}
          y={y + h / 2 + 12}
          textAnchor="middle"
          fill="#6a6a6a"
          fontSize={10.5}
          fontWeight={400}
        >
          {sub}
        </text>
      )}
    </g>
  );
}

function ArrowDefs() {
  return (
    <defs>
      <marker id="arrow-ink" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#222222" />
      </marker>
      <marker id="arrow-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#929292" />
      </marker>
      <marker id="arrow-rausch" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M 0 1 L 10 5 L 0 9 z" fill="#ff385c" />
      </marker>
      <pattern id="dot-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <circle cx="1.5" cy="1.5" r="1" fill="#e6e6e6" />
      </pattern>
    </defs>
  );
}

function Background({ w, h, compact }: { w: number; h: number; compact?: boolean }) {
  return (
    <>
      <ArrowDefs />
      <rect width={w} height={h} fill={compact ? '#f7f7f7' : '#fcfcfc'} />
      <rect width={w} height={h} fill="url(#dot-grid)" opacity={compact ? 0.85 : 0.7} />
    </>
  );
}

function renderSvgById(id: string, { compact = false }: SvgProps) {
  switch (id) {
    case 'course-roadmap':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Course Roadmap">
          <Background w={720} h={260} compact={compact} />
          <line x1="168" y1="130" x2="196" y2="130" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="344" y1="130" x2="372" y2="130" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="520" y1="130" x2="548" y2="130" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <NodeBox x={24} y={76} w={144} h={108} label="01 · Foundations" sub="HTTP · Math · Frame" />
          <NodeBox x={200} y={76} w={144} h={108} label="02 · Scaling" sub="LB · Hashing · Cache" />
          <NodeBox x={376} y={76} w={144} h={108} label="03 · Data" sub="SQL · Shards · Kafka" />
          <NodeBox x={552} y={76} w={144} h={108} label="04 · Blueprints" sub="4 Case Studies" accent />
          <text x={96} y={208} textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Ch. 01–03</text>
          <text x={272} y={208} textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Ch. 04–06</text>
          <text x={448} y={208} textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Ch. 07–09</text>
          <text x={624} y={208} textAnchor="middle" fill="#e00b41" fontSize={10.5} fontWeight={600}>Ch. 10–13</text>
        </svg>
      );

    case 'request-lifecycle':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="HTTP Request Lifecycle">
          <Background w={720} h={260} compact={compact} />
          <path d="M 96 106 L 96 58 L 210 58" fill="none" stroke="#929292" strokeWidth="1.4" strokeDasharray="4 4" markerEnd="url(#arrow-muted)" />
          <text x="152" y="48" textAnchor="middle" fill="#6a6a6a" fontSize={10}>1. DNS UDP/53</text>
          <NodeBox x={214} y={32} w={122} h={52} label="DNS Resolver" sub="203.0.113.42" muted />
          <line x1="158" y1="148" x2="196" y2="148" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <line x1="332" y1="148" x2="366" y2="148" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="496" y1="148" x2="532" y2="148" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 594 182 L 594 210" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <path d="M 264 182 Q 180 228 96 184" fill="none" stroke="#ff385c" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#arrow-rausch)" />
          <text x="180" y="226" textAnchor="middle" fill="#e00b41" fontSize={10} fontWeight={600}>cache hit (~15 ms)</text>
          <NodeBox x={34} y={114} w={124} h={68} label="Client" sub="TLS 1.3 + HTTP/3" accent />
          <NodeBox x={200} y={114} w={132} h={68} label="CDN Edge" sub="Global PoP" />
          <NodeBox x={370} y={114} w={126} h={68} label="Load Balancer" sub="L4 / L7 Proxy" />
          <NodeBox x={536} y={114} w={116} h={68} label="App Server" sub="Stateless API" />
          <NodeBox x={536} y={214} w={116} h={34} label="Redis / Postgres" muted />
        </svg>
      );

    case 'latency-scale':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Latency Scale">
          <Background w={720} h={260} compact={compact} />
          {[
            { label: 'L1 Cache', val: '1 ns', w: 28, color: '#222222', y: 40 },
            { label: 'Main Memory', val: '100 ns', w: 86, color: '#222222', y: 76 },
            { label: 'NVMe SSD Read', val: '100 µs', w: 176, color: '#3f3f3f', y: 112 },
            { label: 'Same-AZ RTT', val: '0.5 ms', w: 248, color: '#6a6a6a', y: 148 },
            { label: 'Cross-AZ RTT', val: '2 ms', w: 320, color: '#6a6a6a', y: 184 },
            { label: 'Cross-Region', val: '150 ms', w: 468, color: '#ff385c', y: 220 },
          ].map((row) => (
            <g key={row.label}>
              <text x="150" y={row.y + 4} textAnchor="end" fill="#222222" fontSize={12} fontWeight={500}>
                {row.label}
              </text>
              <rect x="168" y={row.y - 10} width={470} height={20} rx={10} fill="#ebebeb" />
              <rect x="168" y={row.y - 10} width={row.w} height={20} rx={10} fill={row.color} />
              <text x={178 + row.w} y={row.y + 4} fill={row.color === '#ff385c' ? '#e00b41' : '#222222'} fontSize={11} fontWeight={600}>
                {row.val}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'design-framework':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="4-Step Framework">
          <Background w={720} h={260} compact={compact} />
          <path d="M 164 128 L 194 128" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 338 128 L 368 128" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 512 128 L 542 128" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <path d="M 616 176 Q 360 242 96 178" fill="none" stroke="#c1c1c1" strokeWidth="1.4" strokeDasharray="5 4" markerEnd="url(#arrow-muted)" />
          <text x="360" y="232" textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Iterate on trade-offs &amp; bottlenecks</text>
          <NodeBox x={28} y={84} w={136} h={88} label="1. Scope" sub="5 min · SLOs" />
          <NodeBox x={200} y={84} w={136} h={88} label="2. Math" sub="5 min · QPS/GB" />
          <NodeBox x={374} y={84} w={136} h={88} label="3. Blueprint" sub="15 min · Core API" />
          <NodeBox x={548} y={84} w={140} h={88} label="4. Deep Dive" sub="15 min · Failures" accent />
        </svg>
      );

    case 'load-balancer':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Load Balancer">
          <Background w={720} h={260} compact={compact} />
          <line x1="152" y1="130" x2="210" y2="130" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <path d="M 380 116 L 464 56" fill="none" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="380" y1="130" x2="464" y2="130" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 380 144 L 464 204" fill="none" stroke="#c1c1c1" strokeWidth="1.5" strokeDasharray="5 4" />
          <circle cx="422" cy="174" r="9" fill="#fff5f7" stroke="#c13515" strokeWidth="1.4" />
          <path d="M 418 170 L 426 178 M 426 170 L 418 178" stroke="#c13515" strokeWidth="1.6" />
          <NodeBox x={32} y={96} w={120} h={68} label="Clients" sub="HTTPS Traffic" />
          <NodeBox x={216} y={86} w={164} h={88} label="Load Balancer" sub="L4/L7 + Health Checks" accent />
          <NodeBox x={470} y={26} w={210} h={56} label="API Server A" sub="200 OK · healthy" />
          <NodeBox x={470} y={102} w={210} h={56} label="API Server B" sub="200 OK · healthy" />
          <NodeBox x={470} y={178} w={210} h={56} label="API Server C" sub="503 · drained" muted dashed />
        </svg>
      );

    case 'consistent-hashing':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Consistent Hash Ring">
          <Background w={720} h={260} compact={compact} />
          <circle cx="290" cy="130" r="88" fill="#ffffff" stroke="#dddddd" strokeWidth="4" />
          <path d="M 290 42 A 88 88 0 0 1 378 130" fill="none" stroke="#ff385c" strokeWidth="4" strokeLinecap="round" />
          {[
            { cx: 290, cy: 42, label: 'Node A', lx: 290, ly: 22, accent: false },
            { cx: 378, cy: 130, label: 'Node B', lx: 416, ly: 134, accent: true },
            { cx: 290, cy: 218, label: 'Node C', lx: 290, ly: 242, accent: false },
            { cx: 202, cy: 130, label: 'Node D', lx: 162, ly: 134, accent: false },
          ].map((n) => (
            <g key={n.label}>
              <circle cx={n.cx} cy={n.cy} r="10" fill={n.accent ? '#ff385c' : '#222222'} />
              <circle cx={n.cx} cy={n.cy} r="4" fill="#ffffff" />
              <text x={n.lx} y={n.ly} textAnchor="middle" fill={n.accent ? '#e00b41' : '#222222'} fontSize={11.5} fontWeight={600}>
                {n.label}
              </text>
            </g>
          ))}
          <circle cx="348" cy="64" r="6" fill="#fff5f7" stroke="#ff385c" strokeWidth="2" />
          <text x="380" y="58" fill="#e00b41" fontSize={10.5} fontWeight={600}>key:101 →</text>
          <NodeBox x={476} y={54} w={212} h={152} label="Only ~K / N Keys Move" sub="100–200 virtual nodes / server" muted />
          <text x={582} y={160} textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Balanced load · No herd effect</text>
          <rect x={516} y={172} width={132} height={20} rx={10} fill="#fff5f7" stroke="#ffd1da" />
          <text x={582} y={185} textAnchor="middle" fill="#e00b41" fontSize={10} fontWeight={600}>Clockwise lookup</text>
        </svg>
      );

    case 'caching-layers':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Caching Layers">
          <Background w={720} h={260} compact={compact} />
          <line x1="138" y1="126" x2="158" y2="126" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="274" y1="126" x2="294" y2="126" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="410" y1="126" x2="430" y2="126" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <line x1="554" y1="126" x2="574" y2="126" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <NodeBox x={22} y={84} w={116} h={84} label="Browser" sub="0 ms local" />
          <NodeBox x={162} y={84} w={112} h={84} label="CDN Edge" sub="~15 ms PoP" />
          <NodeBox x={298} y={84} w={112} h={84} label="Gateway" sub="~2 ms edge" />
          <NodeBox x={434} y={84} w={120} h={84} label="Redis" sub="~1 ms hot RAM" accent />
          <NodeBox x={578} y={84} w={120} h={84} label="Database" sub="Disk fallback" muted />
          <path d="M 38 206 L 682 206" stroke="#dddddd" strokeWidth="2" />
          <circle cx="80" cy="206" r="5" fill="#ff385c" />
          <circle cx="638" cy="206" r="5" fill="#222222" />
          <text x="80" y="228" textAnchor="middle" fill="#e00b41" fontSize={10.5} fontWeight={600}>Fastest · Closest to user</text>
          <text x="626" y="228" textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Source of truth</text>
        </svg>
      );

    case 'storage-engines':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="B-Tree vs LSM-Tree">
          <Background w={720} h={260} compact={compact} />
          <rect x="28" y="28" width="318" height="204" rx={16} fill="#ffffff" stroke="#ebebeb" strokeWidth="1.5" />
          <text x="187" y="54" textAnchor="middle" fill="#222222" fontSize={13} fontWeight={700}>B-Tree · Read-Optimized</text>
          <line x1="187" y1="104" x2="122" y2="140" stroke="#222222" strokeWidth="1.4" />
          <line x1="187" y1="104" x2="252" y2="140" stroke="#222222" strokeWidth="1.4" />
          <NodeBox x={135} y={70} w={104} h={34} label="Root Page" />
          <NodeBox x={64} y={140} w={116} h={38} label="Leaf 1–50" muted />
          <NodeBox x={194} y={140} w={116} h={38} label="Leaf 51–100" muted />
          <text x="187" y="210" textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>In-place updates · Postgres / MySQL</text>
          <rect x="374" y="28" width="318" height="204" rx={16} fill="#ffffff" stroke="#ebebeb" strokeWidth="1.5" />
          <text x="533" y="54" textAnchor="middle" fill="#e00b41" fontSize={13} fontWeight={700}>LSM-Tree · Write-Optimized</text>
          <line x1="533" y1="108" x2="533" y2="132" stroke="#ff385c" strokeWidth="1.6" markerEnd="url(#arrow-rausch)" />
          <NodeBox x={450} y={70} w={166} h={38} label="MemTable + WAL" accent />
          <NodeBox x={410} y={136} w={116} h={42} label="SSTable L0" sub="Immutable" muted />
          <NodeBox x={540} y={136} w={116} h={42} label="SSTable L1" sub="Compacted" muted />
          <text x="533" y="210" textAnchor="middle" fill="#6a6a6a" fontSize={10.5}>Sequential appends · Cassandra / RocksDB</text>
        </svg>
      );

    case 'replication-sharding':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Replication Topology">
          <Background w={720} h={260} compact={compact} />
          <line x1="154" y1="90" x2="218" y2="90" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <path d="M 380 86 L 478 64" fill="none" stroke="#222222" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#arrow-ink)" />
          <path d="M 380 104 L 478 148" fill="none" stroke="#222222" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#arrow-ink)" />
          <line x1="154" y1="196" x2="478" y2="176" stroke="#929292" strokeWidth="1.4" markerEnd="url(#arrow-muted)" />
          <text x="426" y="64" textAnchor="middle" fill="#6a6a6a" fontSize={10}>WAL</text>
          <text x="426" y="138" textAnchor="middle" fill="#6a6a6a" fontSize={10}>WAL</text>
          <NodeBox x={34} y={62} w={120} h={56} label="Writes" sub="POST / PUT" accent />
          <NodeBox x={34} y={168} w={120} h={56} label="Reads" sub="GET queries" muted />
          <NodeBox x={224} y={54} w={156} h={76} label="Primary (Leader)" sub="Single write source" accent />
          <NodeBox x={484} y={32} w={196} h={64} label="Replica 1" sub="Async · Read scaling" />
          <NodeBox x={484} y={128} w={196} h={64} label="Replica 2" sub="Async · Failover standby" />
        </svg>
      );

    case 'message-queue':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Pub/Sub Event Log">
          <Background w={720} h={260} compact={compact} />
          <line x1="168" y1="130" x2="218" y2="130" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <path d="M 418 112 L 486 58" fill="none" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <line x1="418" y1="130" x2="486" y2="130" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <path d="M 418 148 L 486 202" fill="none" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <NodeBox x={28} y={96} w={140} h={68} label="Order Service" sub="Producer" />
          <rect x="224" y="72" width="194" height="116" rx={14} fill="#fff5f7" stroke="#ff385c" strokeWidth="1.8" />
          <text x="321" y="96" textAnchor="middle" fill="#e00b41" fontSize={12} fontWeight={700}>orders.created</text>
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={244 + i * 32} y={114} width={26} height={24} rx={5} fill="#ffffff" stroke="#ffd1da" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={`p2-${i}`} x={244 + i * 32} y={146} width={26} height={24} rx={5} fill="#ffffff" stroke="#ffd1da" />
          ))}
          <NodeBox x={492} y={28} w={194} h={56} label="Inventory Group" sub="Offset 142" />
          <NodeBox x={492} y={102} w={194} h={56} label="Email & SMS Group" sub="Offset 139" />
          <NodeBox x={492} y={176} w={194} h={56} label="Analytics Group" sub="Offset 142" />
        </svg>
      );

    case 'rate-limiter':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Rate Limiter">
          <Background w={720} h={260} compact={compact} />
          <line x1="154" y1="100" x2="218" y2="100" stroke="#222222" strokeWidth="1.6" markerEnd="url(#arrow-ink)" />
          <line x1="424" y1="90" x2="496" y2="70" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="424" y1="118" x2="496" y2="152" stroke="#ff385c" strokeWidth="1.6" strokeDasharray="4 3" markerEnd="url(#arrow-rausch)" />
          <line x1="322" y1="142" x2="322" y2="176" stroke="#ff385c" strokeWidth="1.6" markerEnd="url(#arrow-rausch)" />
          <NodeBox x={32} y={66} w={122} h={68} label="Client" sub="API Key / IP" />
          <NodeBox x={224} y={58} w={198} h={84} label="API Gateway" sub="Token Bucket Middleware" accent />
          <NodeBox x={224} y={182} w={198} h={54} label="Redis Cluster" sub="Atomic Lua script" />
          <NodeBox x={502} y={36} w={184} h={60} label="Upstream API" sub="200 OK · allowed" />
          <NodeBox x={502} y={124} w={184} h={60} label="429 Rejected" sub="Retry-After header" accent />
        </svg>
      );

    case 'url-shortener':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="URL Shortener">
          <Background w={720} h={260} compact={compact} />
          <line x1="152" y1="100" x2="210" y2="100" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <line x1="378" y1="90" x2="458" y2="66" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="378" y1="118" x2="458" y2="152" stroke="#929292" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arrow-muted)" />
          <line x1="294" y1="142" x2="294" y2="178" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <NodeBox x={28} y={66} w={124} h={68} label="Browser" sub="GET /a9X2kP" />
          <NodeBox x={216} y={58} w={162} h={84} label="Redirect Service" sub="Base62 · 302" accent />
          <NodeBox x={216} y={182} w={162} h={52} label="Redis Hot Cache" sub="90%+ hit rate" />
          <NodeBox x={464} y={32} w={222} h={62} label="Primary DB" sub="id → long_url (3 TB / 5y)" />
          <NodeBox x={464} y={128} w={222} h={62} label="Kafka → Analytics" sub="Async click aggregation" muted />
        </svg>
      );

    case 'chat-system':
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="Chat System">
          <Background w={720} h={260} compact={compact} />
          <line x1="138" y1="68" x2="196" y2="68" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <line x1="138" y1="192" x2="196" y2="192" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <path d="M 358 68 L 418 112" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 418 148 L 358 192" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <line x1="278" y1="100" x2="278" y2="160" stroke="#929292" strokeWidth="1.4" strokeDasharray="4 3" />
          <line x1="564" y1="106" x2="564" y2="74" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <line x1="564" y1="154" x2="564" y2="186" stroke="#929292" strokeWidth="1.4" strokeDasharray="4 3" markerEnd="url(#arrow-muted)" />
          <NodeBox x={24} y={40} w={114} h={56} label="Alice App" sub="WSS" />
          <NodeBox x={24} y={164} w={114} h={56} label="Bob App" sub="WSS" />
          <NodeBox x={202} y={38} w={156} h={60} label="Chat Gateway A" sub="Stateful WSS" accent />
          <NodeBox x={202} y={162} w={156} h={60} label="Chat Gateway B" sub="Stateful WSS" accent />
          <rect x={218} y={114} width={124} height={32} rx={16} fill="#f7f7f7" stroke="#dddddd" />
          <text x={280} y={134} textAnchor="middle" fill="#222222" fontSize={10.5} fontWeight={600}>Redis Session Map</text>
          <NodeBox x={424} y={102} w={150} h={56} label="Message Service" sub="Snowflake IDs" />
          <NodeBox x={500} y={24} w={196} h={48} label="ScyllaDB / Cassandra" sub="History" muted />
          <NodeBox x={500} y={188} w={196} h={48} label="APNs / FCM Push" sub="Offline" muted />
        </svg>
      );

    case 'news-feed':
    default:
      return (
        <svg viewBox="0 0 720 260" className="w-full h-full" role="img" aria-label="News Feed Hybrid Fan-Out">
          <Background w={720} h={260} compact={compact} />
          <line x1="164" y1="74" x2="220" y2="74" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 380 62 L 458 50" stroke="#222222" strokeWidth="1.5" markerEnd="url(#arrow-ink)" />
          <path d="M 380 86 L 458 118" stroke="#ff385c" strokeWidth="1.7" strokeDasharray="4 3" markerEnd="url(#arrow-rausch)" />
          <line x1="164" y1="194" x2="220" y2="194" stroke="#ff385c" strokeWidth="1.8" markerEnd="url(#arrow-rausch)" />
          <path d="M 380 184 L 458 148" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <path d="M 380 202 L 458 196" stroke="#222222" strokeWidth="1.4" markerEnd="url(#arrow-ink)" />
          <NodeBox x={26} y={44} w={138} h={60} label="Author Posts" sub="Write path" />
          <NodeBox x={224} y={44} w={156} h={60} label="Fan-Out Workers" sub="Kafka async" />
          <NodeBox x={464} y={24} w={224} h={52} label="Redis Timelines" sub="Push for &lt; 10K followers" />
          <NodeBox x={464} y={100} w={224} h={52} label="Celebrity Store" sub="Pull-only on read" accent />
          <NodeBox x={26} y={164} w={138} h={60} label="Reader Opens App" sub="Cursor page" accent />
          <NodeBox x={224} y={164} w={156} h={60} label="Feed Service" sub="Merge &amp; rank" />
          <NodeBox x={464} y={176} w={224} h={52} label="Post Hydration DB" sub="Batch MGET + media" muted />
        </svg>
      );
  }
}

export function ArchitectureThumbnail({ id }: { id: string }) {
  return (
    <div className="w-full h-full select-none pointer-events-none">
      {renderSvgById(id, { compact: true })}
    </div>
  );
}

export function ArchitectureDiagramSvg({ id }: { id: string }) {
  return (
    <div className="w-full h-full select-none">
      {renderSvgById(id, { compact: false })}
    </div>
  );
}
