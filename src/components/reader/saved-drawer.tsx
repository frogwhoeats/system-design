'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useCourseProgress } from '@/providers/course-progress-provider';
import { CheckCircleIcon, HeartIcon } from '@/components/ui/icons';
import type { CourseChapter } from '@/types/course';

interface SavedDrawerProps {
  open: boolean;
  onClose: () => void;
  chapters: CourseChapter[];
}

export function SavedDrawer({ open, onClose, chapters }: SavedDrawerProps) {
  const { saved, completed, toggleSaved, hydrated } = useCourseProgress();

  useEffect(() => {
    if (!open) return;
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

  if (!open) return null;

  const savedChapters = hydrated ? chapters.filter((ch) => saved.includes(ch.url)) : [];
  const pct = chapters.length > 0 ? Math.round((completed.length / chapters.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50" onClick={onClose} role="dialog" aria-modal="true" aria-label="Saved chapters">
      <div className="w-full max-w-md bg-canvas h-full flex flex-col shadow-design" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-hairline-soft">
          <div>
            <h2 className="text-[18px] font-semibold text-ink">Your reading list</h2>
            <p className="text-[13px] text-muted mt-0.5">
              {completed.length} of {chapters.length} chapters completed ({pct}%)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved chapters"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-strong text-ink hover:bg-hairline-soft cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="px-6 py-4 bg-surface-soft border-b border-hairline-soft">
          <div className="flex items-center justify-between text-[12px] font-semibold text-ink mb-2">
            <span>Course progress</span>
            <span>{pct}%</span>
          </div>
          <div className="h-2 w-full rounded-full bg-hairline-soft overflow-hidden">
            <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {savedChapters.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-16">
              <div className="h-14 w-14 rounded-full bg-surface-soft flex items-center justify-center mb-4">
                <HeartIcon filled={false} className="w-7 h-7" />
              </div>
              <h3 className="text-[16px] font-semibold text-ink">No saved chapters yet</h3>
              <p className="text-[14px] text-muted mt-1 max-w-[260px]">
                Tap the heart icon on any chapter card or lesson page to bookmark it for later.
              </p>
              <Link
                href="/docs"
                onClick={onClose}
                className="mt-6 inline-flex h-11 items-center justify-center rounded-[8px] bg-primary px-5 text-[14px] font-medium text-white hover:bg-primary-active transition-colors"
              >
                Start reading
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-hairline-soft">
              {savedChapters.map((ch) => (
                <li key={ch.url} className="py-4 flex items-start justify-between gap-3">
                  <Link href={ch.url} onClick={onClose} className="flex-1 min-w-0 group">
                    <div className="flex items-center gap-2 text-[12px] text-muted">
                      <span className="font-semibold text-ink">{ch.chapter}</span>
                      <span>·</span>
                      <span>{ch.part}</span>
                      {completed.includes(ch.url) && <CheckCircleIcon filled className="w-3.5 h-3.5 shrink-0" />}
                    </div>
                    <h4 className="text-[15px] font-semibold text-ink group-hover:underline mt-0.5 truncate">
                      {ch.title}
                    </h4>
                    <p className="text-[13px] text-muted mt-0.5 line-clamp-1">
                      {ch.readTime} read · {ch.level}
                    </p>
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSaved(ch.url)}
                    aria-label={`Remove ${ch.title} from saved`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface-soft cursor-pointer shrink-0"
                  >
                    <HeartIcon filled className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
