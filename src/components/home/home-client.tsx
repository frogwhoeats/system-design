'use client';

import React, { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { SavedDrawer } from '@/components/reader/saved-drawer';
import { BlueprintCard, ChapterCard } from '@/components/home/chapter-card';
import { CategoryIcon, LaurelLeft, LaurelRight, SearchIcon } from '@/components/ui/icons';
import { COURSE_CATEGORIES, EXPLORE_TOPICS } from '@/config/site';
import type { CourseChapter, CourseLevel, CourseTrack } from '@/types/course';

export function HomeClient({ chapters }: { chapters: CourseChapter[] }) {
  const [activeTrack, setActiveTrack] = useState<CourseTrack>('curriculum');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<'All' | CourseLevel>('All');
  const [savedOpen, setSavedOpen] = useState(false);
  const gridRef = useRef<HTMLElement>(null);

  const blueprints = useMemo(
    () => chapters.filter((ch) => ch.category === 'Case Studies'),
    [chapters],
  );

  const filteredChapters = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return chapters.filter((ch) => {
      if (activeTrack === 'blueprints' && ch.track !== 'blueprints') return false;
      if (activeTrack === 'reference' && ch.track !== 'reference') return false;
      if (activeCategory !== 'All' && ch.category !== activeCategory) return false;
      if (levelFilter !== 'All' && ch.level !== levelFilter) return false;
      if (q) {
        const hay = `${ch.title} ${ch.description} ${ch.part} ${ch.category} ${ch.level}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [chapters, activeTrack, activeCategory, levelFilter, searchQuery]);

  const handleTrackChange = (track: CourseTrack) => {
    setActiveTrack(track);
    setActiveCategory('All');
    setSearchQuery('');
    setLevelFilter('All');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isFiltered =
    activeTrack !== 'curriculum' ||
    activeCategory !== 'All' ||
    levelFilter !== 'All' ||
    searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col bg-canvas">
      <SiteHeader
        activeTrack={activeTrack}
        onTrackChange={handleTrackChange}
        onOpenSaved={() => setSavedOpen(true)}
        totalChapters={chapters.length}
      />

      <main className="flex-1">
        <section className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10 pt-8 pb-6">
          <div className="mx-auto max-w-[850px]">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center w-full rounded-[24px] sm:rounded-full border border-hairline bg-canvas shadow-design p-2 sm:pl-2 sm:pr-2 sm:h-[66px]"
            >
              <label className="flex-1 flex flex-col justify-center px-5 py-2 sm:py-1 rounded-full hover:bg-surface-soft transition-colors cursor-text min-w-0">
                <span className="text-[12px] font-semibold text-ink leading-tight">Topic</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search chapters, Kafka, sharding…"
                  className="text-[14px] text-ink placeholder:text-muted bg-transparent focus:outline-none truncate"
                />
              </label>

              <span className="hidden sm:block h-8 w-px bg-hairline shrink-0" aria-hidden="true" />

              <label className="sm:w-[170px] flex flex-col justify-center px-5 py-2 sm:py-1 rounded-full hover:bg-surface-soft transition-colors cursor-pointer">
                <span className="text-[12px] font-semibold text-ink leading-tight">Level</span>
                <select
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value as 'All' | CourseLevel)}
                  className="text-[14px] text-muted bg-transparent focus:outline-none cursor-pointer font-normal"
                >
                  <option value="All">Any level</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </label>

              <span className="hidden sm:block h-8 w-px bg-hairline shrink-0" aria-hidden="true" />

              <div className="flex items-center justify-between gap-3 pl-5 pr-1 py-1 sm:w-[210px]">
                <label className="flex flex-col justify-center min-w-0 flex-1 cursor-pointer">
                  <span className="text-[12px] font-semibold text-ink leading-tight">Format</span>
                  <select
                    value={activeTrack}
                    onChange={(e) => setActiveTrack(e.target.value as CourseTrack)}
                    className="text-[14px] text-muted bg-transparent focus:outline-none cursor-pointer truncate"
                  >
                    <option value="curriculum">All chapters</option>
                    <option value="blueprints">Blueprints</option>
                    <option value="reference">Cheat sheets</option>
                  </select>
                </label>

                <button
                  type="submit"
                  aria-label="Search chapters"
                  className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white hover:bg-primary-active transition-colors shrink-0 cursor-pointer focus-ink"
                >
                  <SearchIcon className="w-[18px] h-[18px]" />
                </button>
              </div>
            </form>
          </div>
        </section>

        <div className="border-b border-hairline-soft bg-canvas">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <div className="flex items-center justify-between gap-6">
              <div className="flex items-center gap-7 sm:gap-9 overflow-x-auto no-scrollbar py-3">
                {COURSE_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat);
                        if (cat === 'Case Studies') setActiveTrack('curriculum');
                      }}
                      className={`group relative flex flex-col items-center gap-1.5 pb-2 pt-1 shrink-0 transition-colors cursor-pointer focus-ink ${
                        active ? 'text-ink' : 'text-muted hover:text-ink'
                      }`}
                    >
                      <CategoryIcon name={cat} className="w-5 h-5" />
                      <span className="text-[12px] font-semibold whitespace-nowrap">{cat}</span>
                      {active && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-ink" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="hidden lg:flex items-center gap-2 shrink-0">
                {isFiltered && (
                  <button
                    type="button"
                    onClick={() => handleTrackChange('curriculum')}
                    className="h-9 rounded-full border border-hairline px-3.5 text-[13px] font-medium text-ink hover:bg-surface-soft transition-colors cursor-pointer"
                  >
                    Clear filters
                  </button>
                )}
                <Link
                  href="/docs"
                  className="inline-flex h-10 items-center justify-center rounded-[8px] bg-primary px-4 text-[14px] font-medium text-white hover:bg-primary-active transition-colors whitespace-nowrap"
                >
                  Start course
                </Link>
              </div>
            </div>
          </div>
        </div>

        <section ref={gridRef} className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10 pt-10 pb-14 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
            <div>
              <h1 className="text-[28px] font-bold leading-[1.25] tracking-[-0.015em] text-ink">
                {activeTrack === 'blueprints'
                  ? 'Real-world architecture blueprints'
                  : activeTrack === 'reference'
                    ? 'Quick-reference cheat sheets'
                    : 'Inspiration for scalable architectures'}
              </h1>
              <p className="text-[15px] text-muted mt-1.5 max-w-2xl">
                A complete open-source system design course written in pure Markdown — organized into chapters with worked math, failure modes, trade-offs, and interactive SVG diagrams.
              </p>
            </div>
            <p className="text-[14px] font-medium text-muted shrink-0">
              {filteredChapters.length} {filteredChapters.length === 1 ? 'chapter' : 'chapters'}
            </p>
          </div>

          {filteredChapters.length === 0 ? (
            <div className="rounded-[20px] border border-hairline bg-surface-soft py-16 px-6 text-center">
              <h2 className="text-[18px] font-semibold text-ink">No matching chapters found</h2>
              <p className="text-[14px] text-muted mt-1.5">
                Try clearing a filter or searching for a broader topic like “caching” or “SQL”.
              </p>
              <button
                type="button"
                onClick={() => handleTrackChange('curriculum')}
                className="mt-5 inline-flex h-11 items-center justify-center rounded-[8px] border border-ink bg-canvas px-5 text-[14px] font-medium text-ink hover:bg-surface-strong transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-9">
              {filteredChapters.map((chapter) => (
                <ChapterCard key={chapter.url} chapter={chapter} />
              ))}
            </div>
          )}
        </section>

        {!isFiltered && blueprints.length > 0 && (
          <section className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10 py-12 border-t border-hairline-soft">
            <div className="flex items-end justify-between gap-4 mb-7">
              <div>
                <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-ink">
                  Featured case-study blueprints
                </h2>
                <p className="text-[14px] text-muted mt-1">
                  Apply every building block to end-to-end designs of production systems.
                </p>
              </div>
              <Link
                href="/docs/04-case-studies/01-rate-limiter"
                className="hidden sm:inline-flex text-[14px] font-semibold text-ink underline underline-offset-4 hover:text-primary transition-colors shrink-0"
              >
                View blueprints
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {blueprints.map((chapter) => (
                <BlueprintCard key={chapter.url} chapter={chapter} />
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10 py-16 border-t border-hairline-soft">
          <div className="flex flex-col items-center text-center">
            <div className="flex items-center gap-3 sm:gap-5">
              <LaurelLeft className="h-16 w-9 sm:h-20 sm:w-11" />
              <span className="text-[56px] sm:text-[64px] font-bold leading-[1.05] tracking-[-1px] text-ink tabular-nums">
                {chapters.length}
              </span>
              <LaurelRight className="h-16 w-9 sm:h-20 sm:w-11" />
            </div>
            <h2 className="text-[20px] font-semibold text-ink mt-3">
              In-depth Markdown chapters
            </h2>
            <p className="text-[14px] text-muted mt-1.5 max-w-md">
              Built to read comfortably on this site or directly on GitHub — zero lock-in, with SVG diagrams and readable ASCII fallbacks.
            </p>

            <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-6 w-full max-w-3xl pt-8 border-t border-hairline-soft">
              {[
                { num: '4', label: 'Core Parts' },
                { num: '4', label: 'System Blueprints' },
                { num: '14', label: 'SVG Diagrams' },
                { num: '2', label: 'Cheat Sheets' },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col items-center">
                  <span className="text-[22px] font-bold text-ink">{stat.num}</span>
                  <span className="text-[13px] text-muted mt-0.5">{stat.label}</span>
                </div>
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/docs"
                className="inline-flex h-12 items-center justify-center rounded-[8px] bg-primary px-6 text-[16px] font-medium text-white hover:bg-primary-active transition-colors"
              >
                Begin Chapter 00
              </Link>
              <Link
                href="/docs/05-reference/01-latency-and-numbers"
                className="inline-flex h-12 items-center justify-center rounded-[8px] border border-ink bg-canvas px-6 text-[16px] font-medium text-ink hover:bg-surface-soft transition-colors"
              >
                Open cheat sheet
              </Link>
            </div>
          </div>
        </section>

        <section className="w-full bg-surface-soft border-t border-hairline-soft py-14">
          <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
            <h2 className="text-[22px] font-semibold tracking-[-0.02em] text-ink mb-6">
              Explore key system design concepts
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-4 gap-y-5">
              {EXPLORE_TOPICS.map((topic) => (
                <Link key={topic.label} href={topic.href} className="group flex flex-col focus-ink rounded-lg">
                  <span className="text-[14px] font-semibold text-ink group-hover:underline leading-snug">
                    {topic.label}
                  </span>
                  <span className="text-[13px] text-muted leading-snug mt-0.5">
                    {topic.sub}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <SavedDrawer open={savedOpen} onClose={() => setSavedOpen(false)} chapters={chapters} />
    </div>
  );
}
