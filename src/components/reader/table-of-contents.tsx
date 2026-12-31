'use client';

import React, { useEffect, useState } from 'react';
import type { TocHeading } from '@/types/course';

export type SerializableTocItem = Pick<TocHeading, 'text' | 'url' | 'depth'>;

export function TableOfContents({ items }: { items: SerializableTocItem[] }) {
  const [activeHash, setActiveHash] = useState<string>('');

  useEffect(() => {
    if (items.length === 0) return;
    const ids = items.map((item) => item.url.replace(/^#/, '')).filter(Boolean);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActiveHash(`#${visible.target.id}`);
      },
      { rootMargin: '-96px 0px -65% 0px', threshold: 0 },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <div className="mt-5 pt-4 border-t border-hairline-soft">
      <h4 className="text-[12px] font-bold uppercase tracking-[0.04em] text-muted mb-2.5">
        On this page
      </h4>
      <ul className="space-y-1.5 max-h-[280px] overflow-y-auto pr-1">
        {items.map((item) => {
          const active = activeHash === item.url;
          return (
            <li key={item.url} className={item.depth >= 3 ? 'pl-3' : ''}>
              <a
                href={item.url}
                className={`block text-[13px] leading-snug transition-colors ${
                  active
                    ? 'text-ink font-semibold border-l-2 border-primary pl-2.5 -ml-[10px]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
