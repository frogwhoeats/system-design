'use client';

import React, { useEffect, useState } from 'react';
import { ArchitectureDiagramSvg } from '@/components/diagrams/architecture-diagrams';
import { DIAGRAM_CATALOG } from '@/components/diagrams/catalog';

interface DiagramBlockProps {
  id: string;
  children?: React.ReactNode;
}

export function DiagramBlock({ id, children }: DiagramBlockProps) {
  const [view, setView] = useState<'svg' | 'ascii'>('svg');
  const [expanded, setExpanded] = useState(false);
  const meta = DIAGRAM_CATALOG[id] ?? {
    id,
    title: 'Architecture Diagram',
    caption: '',
    accentLabel: 'Diagram',
  };

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);

  return (
    <>
      <figure className="my-7 rounded-[14px] border border-hairline bg-canvas overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-hairline-soft bg-canvas">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="inline-flex items-center rounded-full bg-[#fff5f7] border border-[#ffd1da] px-2.5 py-0.5 text-[11px] font-semibold text-primary-active shrink-0">
              {meta.accentLabel}
            </span>
            <figcaption className="text-[14px] font-semibold text-ink truncate">
              {meta.title}
            </figcaption>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="inline-flex rounded-full bg-surface-strong p-0.5 text-[12px] font-medium">
              <button
                type="button"
                onClick={() => setView('svg')}
                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  view === 'svg' ? 'bg-canvas text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                Visual
              </button>
              <button
                type="button"
                onClick={() => setView('ascii')}
                className={`px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                  view === 'ascii' ? 'bg-canvas text-ink shadow-sm' : 'text-muted hover:text-ink'
                }`}
              >
                ASCII
              </button>
            </div>
            <button
              type="button"
              onClick={() => setExpanded(true)}
              aria-label="Expand diagram"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-hairline bg-canvas text-ink hover:bg-surface-soft transition-colors cursor-pointer focus-ink"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            </button>
          </div>
        </div>

        {view === 'svg' ? (
          <div className="w-full aspect-[720/260] bg-[#fcfcfc] cursor-zoom-in" onClick={() => setExpanded(true)}>
            <ArchitectureDiagramSvg id={id} />
          </div>
        ) : (
          <div className="course-code bg-surface-soft border-t-0">
            <pre>{children}</pre>
          </div>
        )}

        {meta.caption && (
          <div className="px-4 py-2.5 border-t border-hairline-soft bg-canvas text-[13px] text-muted leading-snug">
            {meta.caption}
          </div>
        )}
      </figure>

      {expanded && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 sm:p-8"
          onClick={() => setExpanded(false)}
          role="dialog"
          aria-modal="true"
          aria-label={meta.title}
        >
          <div
            className="w-full max-w-5xl rounded-[20px] bg-canvas shadow-design overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-hairline-soft">
              <div>
                <h4 className="text-[16px] font-semibold text-ink">{meta.title}</h4>
                {meta.caption && <p className="text-[13px] text-muted mt-0.5">{meta.caption}</p>}
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close expanded diagram"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-surface-strong text-ink hover:bg-hairline-soft transition-colors cursor-pointer focus-ink"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="w-full aspect-[720/260] bg-[#fcfcfc] p-2 sm:p-4">
              <ArchitectureDiagramSvg id={id} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
