'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { SavedDrawer } from '@/components/reader/saved-drawer';
import { SearchModal } from '@/components/reader/search-modal';
import { TableOfContents, type SerializableTocItem } from '@/components/reader/table-of-contents';
import { CheckCircleIcon, HeartIcon } from '@/components/ui/icons';
import { useCourseProgress } from '@/providers/course-progress-provider';
import type { CourseChapter, CoursePartGroup } from '@/types/course';

interface CourseReaderShellProps {
  chapter: CourseChapter;
  groups: CoursePartGroup[];
  allChapters: CourseChapter[];
  prev: CourseChapter | null;
  next: CourseChapter | null;
  toc: SerializableTocItem[];
  children: React.ReactNode;
}

export function CourseReaderShell({
  chapter,
  groups,
  allChapters,
  prev,
  next,
  toc,
  children,
}: CourseReaderShellProps) {
  const { isSaved, isCompleted, toggleSaved, toggleCompleted, completed, hydrated } =
    useCourseProgress();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const saved = hydrated && isSaved(chapter.url);
  const done = hydrated && isCompleted(chapter.url);
  const pct = allChapters.length > 0 ? Math.round((completed.length / allChapters.length) * 100) : 0;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const sidebarContent = (
    <nav aria-label="Course chapters" className="space-y-6 pb-10">
      {groups.map((group) => (
        <div key={group.id}>
          <div className="px-3 mb-2">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.04em] text-muted">
              {group.title}
            </h3>
          </div>
          <ul className="space-y-0.5">
            {group.chapters.map((item) => {
              const active = item.url === chapter.url;
              const itemDone = hydrated && isCompleted(item.url);
              return (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex items-start gap-2.5 rounded-[10px] px-3 py-2 text-[14px] leading-snug transition-colors ${
                      active
                        ? 'bg-surface-soft text-ink font-semibold'
                        : 'text-body hover:bg-surface-soft hover:text-ink'
                    }`}
                  >
                    <span
                      className={`mt-0.5 shrink-0 font-mono text-[11px] font-semibold w-5 ${
                        active ? 'text-primary' : 'text-muted-soft'
                      }`}
                    >
                      {itemDone ? <CheckCircleIcon filled className="w-4 h-4 -ml-0.5" /> : item.chapter}
                    </span>
                    <span className="flex-1 min-w-0">{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader
        compactSearchTrigger
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSaved={() => setSavedOpen(true)}
        onToggleSidebar={() => setSidebarOpen(true)}
        totalChapters={allChapters.length}
      />

      <div className="mx-auto w-full max-w-[1440px] flex-1 flex items-start gap-0 lg:gap-8 px-5 sm:px-8 lg:px-10">
        <aside className="hidden lg:block w-[268px] shrink-0 sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto pt-8 pr-5 border-r border-hairline-soft">
          {sidebarContent}
        </aside>

        <main className="flex-1 min-w-0 py-8 lg:py-10">
          <article className="mx-auto max-w-[760px]">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-muted mb-5">
              <Link href="/" className="hover:text-ink transition-colors">
                Home
              </Link>
              <span>/</span>
              <span>{chapter.part}</span>
              <span>/</span>
              <span className="text-ink font-medium">Chapter {chapter.chapter}</span>
            </div>

            <header className="pb-6 mb-7 border-b border-hairline-soft">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center rounded-full bg-[#fff5f7] border border-[#ffd1da] px-2.5 py-0.5 text-[11px] font-semibold text-primary-active">
                  Chapter {chapter.chapter}
                </span>
                <span className="inline-flex items-center rounded-full bg-surface-soft border border-hairline-soft px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                  {chapter.level}
                </span>
                <span className="text-[13px] text-muted">{chapter.readTime} read</span>
              </div>

              <h1 className="text-[28px] sm:text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-ink">
                {chapter.title}
              </h1>
              <p className="mt-3 text-[17px] text-muted leading-[1.5]">{chapter.description}</p>

              <div className="mt-5 flex xl:hidden flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleCompleted(chapter.url)}
                  className={`inline-flex h-10 items-center justify-center gap-2 rounded-[8px] px-4 text-[14px] font-medium transition-colors cursor-pointer ${
                    done
                      ? 'bg-surface-strong text-ink border border-hairline'
                      : 'bg-primary text-white hover:bg-primary-active'
                  }`}
                >
                  <CheckCircleIcon filled={done} className="w-4 h-4" />
                  {done ? 'Completed' : 'Mark complete'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaved(chapter.url)}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-[8px] border border-hairline bg-canvas px-4 text-[14px] font-medium text-ink hover:bg-surface-soft transition-colors cursor-pointer"
                >
                  <HeartIcon filled={saved} className="w-4 h-4" />
                  {saved ? 'Saved' : 'Save'}
                </button>
              </div>
            </header>

            <div className="course-prose">{children}</div>

            <div className="mt-12 pt-6 border-t border-hairline-soft flex flex-wrap items-center justify-between gap-3 text-[13px] text-muted">
              <span>
                Source:{' '}
                <code className="font-mono text-[12px] bg-surface-soft border border-hairline-soft rounded px-1.5 py-0.5 text-ink">
                  content/docs/{chapter.filePath}
                </code>
              </span>
              <button
                type="button"
                onClick={() => toggleCompleted(chapter.url)}
                className="font-semibold text-ink underline underline-offset-4 hover:text-primary transition-colors cursor-pointer"
              >
                {done ? 'Completed ✓ (undo)' : 'Mark chapter complete'}
              </button>
            </div>

            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {prev ? (
                <Link
                  href={prev.url}
                  className="group rounded-[14px] border border-hairline bg-canvas p-5 shadow-design-hover flex flex-col gap-1 focus-ink"
                >
                  <span className="text-[12px] font-medium text-muted">← Previous chapter</span>
                  <span className="text-[15px] font-semibold text-ink group-hover:underline">
                    {prev.chapter} · {prev.title}
                  </span>
                </Link>
              ) : (
                <div />
              )}
              {next && (
                <Link
                  href={next.url}
                  className="group rounded-[14px] border border-hairline bg-canvas p-5 shadow-design-hover flex flex-col items-end text-right gap-1 focus-ink"
                >
                  <span className="text-[12px] font-medium text-muted">Next chapter →</span>
                  <span className="text-[15px] font-semibold text-ink group-hover:underline">
                    {next.chapter} · {next.title}
                  </span>
                </Link>
              )}
            </div>
          </article>
        </main>

        <aside className="hidden xl:block w-[290px] shrink-0 sticky top-20 pt-8 pb-10">
          <div className="rounded-[14px] border border-hairline bg-canvas p-6 shadow-design">
            <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-hairline-soft">
              <div>
                <span className="text-[21px] font-bold text-ink">{chapter.readTime}</span>
                <span className="text-[14px] text-muted ml-1">read</span>
              </div>
              <span className="text-[13px] font-semibold text-ink inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-ink" />
                {chapter.level}
              </span>
            </div>

            <div className="py-4 border-b border-hairline-soft">
              <div className="flex items-center justify-between text-[12px] font-semibold text-ink mb-2">
                <span>Your progress</span>
                <span>
                  {hydrated ? completed.length : 0}/{allChapters.length} ({hydrated ? pct : 0}%)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-hairline-soft overflow-hidden">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-300"
                  style={{ width: `${hydrated ? pct : 0}%` }}
                />
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => toggleCompleted(chapter.url)}
                className={`w-full h-12 rounded-[8px] text-[15px] font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-ink ${
                  done
                    ? 'bg-surface-strong text-ink border border-hairline hover:bg-hairline-soft'
                    : 'bg-primary text-white hover:bg-primary-active'
                }`}
              >
                <CheckCircleIcon filled={done} className="w-4 h-4" />
                {done ? 'Chapter completed' : 'Mark as complete'}
              </button>
              <button
                type="button"
                onClick={() => toggleSaved(chapter.url)}
                className="w-full h-11 rounded-[8px] border border-ink bg-canvas text-[14px] font-medium text-ink hover:bg-surface-soft transition-colors cursor-pointer inline-flex items-center justify-center gap-2 focus-ink"
              >
                <HeartIcon filled={saved} className="w-4 h-4" />
                {saved ? 'Saved in reading list' : 'Save chapter'}
              </button>
            </div>

            <TableOfContents items={toc} />
          </div>
        </aside>
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden bg-black/50"
          onClick={() => setSidebarOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Course chapters"
        >
          <div className="w-[300px] max-w-[85vw] h-full bg-canvas shadow-design flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-hairline-soft">
              <span className="text-[16px] font-semibold text-ink">Chapters</span>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close chapters drawer"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-strong text-ink cursor-pointer"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 pt-4">{sidebarContent}</div>
          </div>
        </div>
      )}

      <SiteFooter />
      <SavedDrawer open={savedOpen} onClose={() => setSavedOpen(false)} chapters={allChapters} />
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} chapters={allChapters} />
    </div>
  );
}
