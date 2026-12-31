'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BrandMark,
  HeartIcon,
  SearchIcon,
  TabBlueprintsIcon,
  TabCurriculumIcon,
  TabReferenceIcon,
} from '@/components/ui/icons';
import { useCourseProgress } from '@/providers/course-progress-provider';
import { siteConfig } from '@/config/site';
import type { CourseTrack } from '@/types/course';

interface SiteHeaderProps {
  activeTrack?: CourseTrack;
  onTrackChange?: (track: CourseTrack) => void;
  compactSearchTrigger?: boolean;
  onOpenSearch?: () => void;
  onOpenSaved?: () => void;
  onToggleSidebar?: () => void;
  totalChapters?: number;
}

export function SiteHeader({
  activeTrack = 'curriculum',
  onTrackChange,
  compactSearchTrigger = false,
  onOpenSearch,
  onOpenSaved,
  onToggleSidebar,
  totalChapters = 16,
}: SiteHeaderProps) {
  const { saved, completed, hydrated } = useCourseProgress();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs: Array<{ id: CourseTrack; label: string; isNew?: boolean; href: string }> = [
    { id: 'curriculum', label: 'Curriculum', href: '/' },
    { id: 'blueprints', label: 'Blueprints', isNew: true, href: '/docs/04-case-studies/01-rate-limiter' },
    { id: 'reference', label: 'Reference', isNew: true, href: '/docs/05-reference/01-latency-and-numbers' },
  ];

  const renderIcon = (id: CourseTrack, active: boolean) => {
    if (id === 'blueprints') return <TabBlueprintsIcon active={active} />;
    if (id === 'reference') return <TabReferenceIcon active={active} />;
    return <TabCurriculumIcon active={active} />;
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/95 backdrop-blur border-b border-hairline-soft">
      <div className="mx-auto flex h-20 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
        <div className="flex items-center gap-3 shrink-0">
          {onToggleSidebar && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label="Toggle chapter navigation"
              className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-surface-soft transition-colors cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          )}
          <Link href="/" className="flex items-center gap-2.5 focus-ink rounded-lg py-1">
            <BrandMark className="w-8 h-8" />
            <span className="text-[19px] font-bold tracking-[-0.02em] text-primary hidden sm:inline">
              {siteConfig.appName}
            </span>
          </Link>
        </div>

        {compactSearchTrigger ? (
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden md:flex items-center justify-between gap-3 h-12 w-full max-w-[420px] rounded-full border border-hairline bg-canvas pl-5 pr-2 shadow-design hover:shadow-md transition-shadow cursor-pointer focus-ink"
          >
            <span className="text-[14px] font-medium text-muted truncate">
              Search chapters, diagrams, trade-offs…
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shrink-0">
              <SearchIcon className="w-3.5 h-3.5" />
            </span>
          </button>
        ) : (
          <nav aria-label="Course tracks" className="hidden md:flex items-center gap-8 h-full">
            {tabs.map((tab) => {
              const active = activeTrack === tab.id;
              const content = (
                <span className="relative flex flex-col items-center justify-center h-full px-1">
                  <span className="flex items-center gap-2.5">
                    <span className="relative flex items-center justify-center">
                      {renderIcon(tab.id, active)}
                      {tab.isNew && (
                        <span className="absolute -top-2 -right-5 rounded-full bg-canvas border border-hairline px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.32px] text-ink shadow-sm leading-none">
                          NEW
                        </span>
                      )}
                    </span>
                    <span
                      className={`text-[15px] font-semibold leading-tight transition-colors ${
                        active ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {tab.label}
                    </span>
                  </span>
                  {active && (
                    <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-ink" />
                  )}
                </span>
              );

              if (onTrackChange) {
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onTrackChange(tab.id)}
                    className="h-full cursor-pointer focus-ink"
                  >
                    {content}
                  </button>
                );
              }

              return (
                <Link key={tab.id} href={tab.href} className="h-full focus-ink">
                  {content}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {hydrated && completed.length > 0 && (
            <Link
              href="/docs"
              className="hidden xl:inline-flex items-center gap-2 rounded-full bg-surface-soft border border-hairline-soft px-3.5 py-2 text-[13px] font-medium text-ink hover:bg-surface-strong transition-colors"
            >
              <span className="h-2 w-2 rounded-full bg-primary" />
              {completed.length}/{totalChapters} done
            </Link>
          )}

          <button
            type="button"
            onClick={onOpenSaved}
            aria-label="Open saved chapters"
            className="inline-flex items-center gap-1.5 h-10 rounded-full border border-hairline bg-canvas px-3.5 text-[14px] font-medium text-ink hover:bg-surface-soft transition-colors cursor-pointer focus-ink"
          >
            <HeartIcon filled={hydrated && saved.length > 0} className="w-4 h-4" />
            <span className="hidden sm:inline">Saved</span>
            {hydrated && saved.length > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[11px] font-semibold text-white">
                {saved.length}
              </span>
            )}
          </button>

          <a
            href={siteConfig.githubUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex h-10 w-10 items-center justify-center rounded-full bg-surface-strong text-ink hover:bg-hairline-soft transition-colors focus-ink"
            aria-label="View repository on GitHub"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.15-1.11-1.46-1.11-1.46-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.94.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
            </svg>
          </a>

          {!compactSearchTrigger && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-surface-soft transition-colors cursor-pointer"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                {mobileMenuOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          )}
        </div>
      </div>

      {mobileMenuOpen && !compactSearchTrigger && (
        <div className="md:hidden border-t border-hairline-soft bg-canvas px-5 py-3 flex flex-col gap-1">
          {tabs.map((tab) => {
            const active = activeTrack === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  onTrackChange?.(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex items-center justify-between rounded-[12px] px-3 py-2.5 text-left text-[15px] font-semibold cursor-pointer ${
                  active ? 'bg-surface-soft text-ink' : 'text-muted'
                }`}
              >
                <span>{tab.label}</span>
                {tab.isNew && (
                  <span className="rounded-full border border-hairline px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink">
                    NEW
                  </span>
                )}
              </button>
            );
          })}
          <Link
            href="/docs"
            onClick={() => setMobileMenuOpen(false)}
            className="mt-1 inline-flex items-center justify-center h-11 rounded-[8px] bg-primary text-white text-[14px] font-medium"
          >
            Open course reader
          </Link>
        </div>
      )}
    </header>
  );
}
