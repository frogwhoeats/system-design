'use client';

import React, { useRef, useState } from 'react';

export function CodeBlock({
  title,
  children,
  ...rest
}: React.HTMLAttributes<HTMLPreElement> & { title?: string }) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = preRef.current?.innerText ?? '';
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="course-code my-6 rounded-[14px] border border-hairline bg-surface-soft overflow-hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-2 border-b border-hairline-soft bg-canvas">
        <span className="font-mono text-[12px] font-medium text-muted truncate">
          {title || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-canvas px-2.5 py-1 text-[12px] font-medium text-ink hover:bg-surface-soft transition-colors cursor-pointer"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre ref={preRef} {...rest}>
        {children}
      </pre>
    </div>
  );
}
