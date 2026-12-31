import { isValidElement, type ReactNode } from 'react';
import type { TocHeading } from '@/types/course';

/**
 * Recursively extracts readable plain text from a ReactNode (such as Fumadocs
 * MDX compiled heading titles that are wrapped in JSX Fragments/elements).
 */
export function extractTocText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTocText).join('');
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractTocText(node.props?.children);
  }
  if (typeof node === 'object' && 'children' in node) {
    return extractTocText((node as { children?: ReactNode }).children);
  }
  return '';
}

export function normalizeToc(
  items: ReadonlyArray<{ title: ReactNode; url: string; depth: number }>,
): TocHeading[] {
  return items.map((item) => {
    const text = extractTocText(item.title).trim();
    return {
      title: item.title,
      text: text || item.url.replace(/^#/, '').replace(/-/g, ' '),
      url: item.url,
      depth: item.depth,
    };
  });
}
