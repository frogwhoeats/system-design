'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { SearchIcon } from '@/components/ui/icons';
import type { CourseChapter } from '@/types/course';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  chapters: CourseChapter[];
}

export function SearchModal({ open, onClose, chapters }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters.slice(0, 8);
    return chapters.filter((ch) =>
      `${ch.title} ${ch.description} ${ch.part} ${ch.category} ${ch.level}`.toLowerCase().includes(q),
    );
  }, [query, chapters]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-16 px-4" onClick={onClose} role="dialog" aria-modal="true" aria-label="Search course">
      <div className="w-full max-w-xl rounded-[20px] bg-canvas shadow-design overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-hairline-soft">
          <SearchIcon className="w-4 h-4 text-muted shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chapters, databases, caching, Kafka, rate limiter…"
            className="w-full text-[15px] text-ink placeholder:text-muted focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-surface-strong px-2.5 py-1 text-[11px] font-semibold text-muted hover:text-ink cursor-pointer"
          >
            ESC
          </button>
        </div>

        <div className="max-h-[420px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <div className="py-12 text-center text-[14px] text-muted">
              No chapters matched <span className="font-semibold text-ink">“{query}”</span>.
            </div>
          ) : (
            <ul className="space-y-0.5">
              {results.map((ch) => (
                <li key={ch.url}>
                  <Link
                    href={ch.url}
                    onClick={onClose}
                    className="flex items-center justify-between gap-4 rounded-[12px] px-4 py-3 hover:bg-surface-soft transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-ink truncate">
                        <span className="text-muted font-medium mr-1.5">{ch.chapter}</span>
                        {ch.title}
                      </div>
                      <div className="text-[12.5px] text-muted truncate mt-0.5">{ch.description}</div>
                    </div>
                    <span className="shrink-0 rounded-full border border-hairline-soft bg-canvas px-2.5 py-0.5 text-[11px] font-medium text-muted">
                      {ch.readTime}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
