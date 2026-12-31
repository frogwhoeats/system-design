import React from 'react';

export function BrandMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="3" y="3" width="11" height="11" rx="3.5" fill="#ff385c" />
      <rect x="18" y="3" width="11" height="11" rx="5.5" stroke="#ff385c" strokeWidth="2.4" />
      <rect x="3" y="18" width="11" height="11" rx="5.5" stroke="#ff385c" strokeWidth="2.4" />
      <rect x="18" y="18" width="11" height="11" rx="3.5" fill="#ff385c" fillOpacity="0.18" stroke="#ff385c" strokeWidth="2.2" />
      <path d="M14 8.5H18M8.5 14V18M14 23.5H18M23.5 14V18" stroke="#ff385c" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function TabCurriculumIcon({ active }: { active?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="6" width="24" height="20" rx="5" fill={active ? '#fff5f7' : '#f7f7f7'} stroke={active ? '#ff385c' : '#6a6a6a'} strokeWidth="1.8" />
      <path d="M16 6V26" stroke={active ? '#ff385c' : '#6a6a6a'} strokeWidth="1.8" />
      <path d="M8.5 12H12.5M8.5 16H12.5M19.5 12H23.5M19.5 16H23.5" stroke={active ? '#222222' : '#929292'} strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function TabBlueprintsIcon({ active }: { active?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="10" height="10" rx="3" fill={active ? '#fff5f7' : '#f7f7f7'} stroke={active ? '#ff385c' : '#6a6a6a'} strokeWidth="1.8" />
      <rect x="18" y="4" width="10" height="10" rx="3" fill={active ? '#ffffff' : '#f7f7f7'} stroke={active ? '#222222' : '#6a6a6a'} strokeWidth="1.8" />
      <rect x="11" y="18" width="10" height="10" rx="3" fill={active ? '#fff5f7' : '#f7f7f7'} stroke={active ? '#ff385c' : '#6a6a6a'} strokeWidth="1.8" />
      <path d="M9 14V16C9 17.5 10.5 19 11 19M23 14V16C23 17.5 21.5 19 21 19" stroke={active ? '#222222' : '#929292'} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function TabReferenceIcon({ active }: { active?: boolean }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="11" fill={active ? '#fff5f7' : '#f7f7f7'} stroke={active ? '#ff385c' : '#6a6a6a'} strokeWidth="1.8" />
      <path d="M16 9V16L20.5 18.5" stroke={active ? '#222222' : '#6a6a6a'} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2" fill={active ? '#ff385c' : '#6a6a6a'} />
    </svg>
  );
}

export function HeartIcon({ filled, className = 'w-5 h-5' }: { filled?: boolean; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill={filled ? '#ff385c' : 'rgba(0,0,0,0.42)'}
      stroke={filled ? '#ff385c' : '#ffffff'}
      strokeWidth="2.4"
      aria-hidden="true"
    >
      <path d="M16 28c7-4.73 14-10 14-17a6.98 6.98 0 0 0-7-7c-1.8 0-3.58.68-4.95 2.05L16 8.1l-2.05-2.05a6.98 6.98 0 0 0-9.9 0A6.98 6.98 0 0 0 2 11c0 7 7 12.27 14 17z" />
    </svg>
  );
}

export function SearchIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7.5" />
      <path d="m20 20-3.8-3.8" />
    </svg>
  );
}

export function CheckCircleIcon({ filled, className = 'w-4 h-4' }: { filled?: boolean; className?: string }) {
  if (filled) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="#ff385c" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="m8.2 12.3 2.6 2.6 5-5.2" fill="none" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
    </svg>
  );
}

export function LaurelLeft({ className = 'h-16 w-9' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 76" fill="none" aria-hidden="true">
      <path d="M36 68C19 56 12 38 18 10" stroke="#222222" strokeWidth="1.8" strokeLinecap="round" />
      {[
        { cx: 18, cy: 18, r: -30 },
        { cx: 14, cy: 30, r: -42 },
        { cx: 14, cy: 43, r: -52 },
        { cx: 19, cy: 55, r: -62 },
        { cx: 28, cy: 64, r: -72 },
      ].map((leaf, i) => (
        <ellipse
          key={i}
          cx={leaf.cx}
          cy={leaf.cy}
          rx="4"
          ry="8.5"
          transform={`rotate(${leaf.r} ${leaf.cx} ${leaf.cy})`}
          fill="#222222"
        />
      ))}
    </svg>
  );
}

export function LaurelRight({ className = 'h-16 w-9' }: { className?: string }) {
  return (
    <svg className={`${className} -scale-x-100`} viewBox="0 0 44 76" fill="none" aria-hidden="true">
      <path d="M36 68C19 56 12 38 18 10" stroke="#222222" strokeWidth="1.8" strokeLinecap="round" />
      {[
        { cx: 18, cy: 18, r: -30 },
        { cx: 14, cy: 30, r: -42 },
        { cx: 14, cy: 43, r: -52 },
        { cx: 19, cy: 55, r: -62 },
        { cx: 28, cy: 64, r: -72 },
      ].map((leaf, i) => (
        <ellipse
          key={i}
          cx={leaf.cx}
          cy={leaf.cy}
          rx="4"
          ry="8.5"
          transform={`rotate(${leaf.r} ${leaf.cx} ${leaf.cy})`}
          fill="#222222"
        />
      ))}
    </svg>
  );
}

export function CategoryIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'All':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="3" width="7" height="7" rx="1.8" />
          <rect x="14" y="3" width="7" height="7" rx="1.8" />
          <rect x="3" y="14" width="7" height="7" rx="1.8" />
          <rect x="14" y="14" width="7" height="7" rx="1.8" />
        </svg>
      );
    case 'Fundamentals':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 1 0 18M12 3a13 13 0 0 0 0 18" />
        </svg>
      );
    case 'Scaling':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 17 9 11l4 4 8-8" />
          <path d="M16 7h5v5" />
        </svg>
      );
    case 'Databases':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <ellipse cx="12" cy="5" rx="8" ry="3" />
          <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
          <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
        </svg>
      );
    case 'Messaging':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case 'Case Studies':
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="m12 2 9 4.5v11L12 22l-9-4.5v-11L12 2Z" />
          <path d="M12 12 21 6.5M12 12v10M12 12 3 6.5" />
        </svg>
      );
    case 'Reference':
    default:
      return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        </svg>
      );
  }
}
