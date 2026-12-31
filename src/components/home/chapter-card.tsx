'use client';

import React from 'react';
import Link from 'next/link';
import { ArchitectureThumbnail } from '@/components/diagrams/architecture-diagrams';
import { CheckCircleIcon, HeartIcon } from '@/components/ui/icons';
import { useCourseProgress } from '@/providers/course-progress-provider';
import type { CourseChapter } from '@/types/course';

export function ChapterCard({ chapter }: { chapter: CourseChapter }) {
  const { isSaved, isCompleted, toggleSaved, hydrated } = useCourseProgress();
  const saved = hydrated && isSaved(chapter.url);
  const completed = hydrated && isCompleted(chapter.url);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[14px] border border-hairline-soft bg-surface-soft shadow-design-hover">
        <Link href={chapter.url} className="block w-full h-full focus-ink rounded-[14px]">
          <div className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]">
            <ArchitectureThumbnail id={chapter.diagram} />
          </div>
        </Link>

        {(chapter.badge || completed) && (
          <div className="absolute top-3 left-3 flex items-center gap-1.5 pointer-events-none">
            {completed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink shadow-design">
                <CheckCircleIcon filled className="w-3.5 h-3.5" />
                Completed
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-canvas px-2.5 py-1 text-[11px] font-semibold text-ink shadow-design">
                {chapter.badge}
              </span>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            toggleSaved(chapter.url);
          }}
          aria-label={saved ? `Remove ${chapter.title} from saved` : `Save ${chapter.title}`}
          className="absolute top-2.5 right-2.5 inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 cursor-pointer focus-ink"
        >
          <HeartIcon filled={saved} className="w-5 h-5" />
        </button>
      </div>

      <Link href={chapter.url} className="mt-3 flex flex-col gap-0.5 focus-ink rounded-lg">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-semibold text-ink leading-[1.3] group-hover:underline">
            {chapter.chapter !== '00' && (
              <span className="text-muted font-medium mr-1.5">{chapter.chapter}</span>
            )}
            {chapter.title}
          </h3>
          <span className="shrink-0 text-[13px] font-medium text-ink leading-[1.3] inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-ink inline-block" aria-hidden="true" />
            {chapter.level}
          </span>
        </div>
        <p className="text-[14px] text-muted leading-[1.4] line-clamp-2">
          {chapter.description}
        </p>
        <p className="text-[13px] text-muted mt-0.5">
          <span className="font-medium text-ink">{chapter.readTime}</span> read · {chapter.part}
        </p>
      </Link>
    </article>
  );
}

export function BlueprintCard({ chapter }: { chapter: CourseChapter }) {
  const { isSaved, toggleSaved, hydrated } = useCourseProgress();
  const saved = hydrated && isSaved(chapter.url);

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/4.3] w-full overflow-hidden rounded-[14px] border border-hairline-soft bg-surface-soft shadow-design-hover flex flex-col justify-between p-4">
        <Link href={chapter.url} className="absolute inset-0 z-0 focus-ink rounded-[14px]" aria-label={chapter.title} />

        <div className="relative z-10 flex items-center justify-between pointer-events-none">
          <span className="inline-flex items-center rounded-full bg-canvas px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.35px] text-ink shadow-design">
            Blueprint {chapter.chapter}
          </span>
          <button
            type="button"
            onClick={() => toggleSaved(chapter.url)}
            aria-label={saved ? `Remove ${chapter.title} from saved` : `Save ${chapter.title}`}
            className="pointer-events-auto inline-flex h-8 w-8 items-center justify-center rounded-full transition-transform hover:scale-110 active:scale-95 cursor-pointer"
          >
            <HeartIcon filled={saved} className="w-5 h-5" />
          </button>
        </div>

        <div className="relative z-0 my-auto aspect-[720/260] w-full rounded-[10px] overflow-hidden border border-hairline-soft bg-canvas shadow-sm transition-transform duration-300 group-hover:scale-[1.03] pointer-events-none">
          <ArchitectureThumbnail id={chapter.diagram} />
        </div>

        <div className="relative z-0 pointer-events-none flex items-center justify-between text-[12px] font-medium text-muted">
          <span>{chapter.readTime} deep dive</span>
          <span className="text-ink font-semibold">{chapter.level}</span>
        </div>
      </div>

      <Link href={chapter.url} className="mt-2.5 focus-ink rounded-lg">
        <h3 className="text-[16px] font-semibold text-ink leading-[1.25] group-hover:underline">
          {chapter.title.replace(/^Design a /, '')}
        </h3>
        <p className="text-[13px] text-muted mt-0.5 line-clamp-1">{chapter.description}</p>
      </Link>
    </article>
  );
}
