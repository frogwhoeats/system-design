import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from '@/lib/course/frontmatter';
import type { CourseChapter, CourseLevel, CoursePartGroup, CourseTrack } from '@/types/course';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'docs');

const PART_DEFINITIONS: Array<{
  id: string;
  title: string;
  subtitle: string;
  match: (c: CourseChapter) => boolean;
}> = [
  { id: 'start', title: 'Start Here', subtitle: 'Overview & roadmap', match: (c) => c.part === 'Start Here' },
  { id: 'foundations', title: 'Part 1 · Foundations', subtitle: 'Protocols, math & framework', match: (c) => c.part === 'Foundations' },
  { id: 'scaling', title: 'Part 2 · Scaling & Traffic', subtitle: 'Balancing, hashing & caching', match: (c) => c.part === 'Scaling & Traffic' },
  { id: 'data', title: 'Part 3 · Data & Messaging', subtitle: 'Storage, sharding & queues', match: (c) => c.part === 'Data & Messaging' },
  { id: 'blueprints', title: 'Part 4 · Blueprints', subtitle: 'Real-world case studies', match: (c) => c.part === 'Blueprints' },
  { id: 'reference', title: 'Reference Desk', subtitle: 'Cheat sheets & trade-offs', match: (c) => c.part === 'Reference Desk' },
];

function walkMarkdownFiles(dir: string, baseDir = dir): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkMarkdownFiles(full, baseDir));
    } else if (/\.(md|mdx)$/i.test(entry.name)) {
      results.push(path.relative(baseDir, full));
    }
  }
  return results;
}

let cachedChapters: CourseChapter[] | null = null;

export function getAllChapters(): CourseChapter[] {
  if (cachedChapters && process.env.NODE_ENV === 'production') {
    return cachedChapters;
  }

  const relFiles = walkMarkdownFiles(CONTENT_DIR);
  const chapters: CourseChapter[] = relFiles.map((relPath) => {
    const fullPath = path.join(CONTENT_DIR, relPath);
    const raw = fs.readFileSync(fullPath, 'utf8');
    const fm = parseFrontmatter(raw);

    const normalizedPath = relPath.replace(/\\/g, '/');
    const withoutExt = normalizedPath.replace(/\.(md|mdx)$/i, '');
    const rawSegments = withoutExt.split('/').filter(Boolean);
    const slug =
      rawSegments.length === 1 && rawSegments[0] === 'index'
        ? []
        : rawSegments[rawSegments.length - 1] === 'index'
          ? rawSegments.slice(0, -1)
          : rawSegments;
    const url = slug.length === 0 ? '/docs' : `/docs/${slug.join('/')}`;

    return {
      slug,
      url,
      filePath: normalizedPath,
      title: String(fm.title ?? rawSegments[rawSegments.length - 1]),
      description: String(fm.description ?? ''),
      chapter: String(fm.chapter ?? '00'),
      part: String(fm.part ?? 'Course'),
      track: (fm.track as CourseTrack) || 'curriculum',
      category: String(fm.category ?? 'Fundamentals'),
      level: (fm.level as CourseLevel) || 'Beginner',
      readTime: String(fm.readTime ?? '10 min'),
      diagram: String(fm.diagram ?? 'course-roadmap'),
      badge: fm.badge ? String(fm.badge) : undefined,
      popular: Boolean(fm.popular),
      isNew: Boolean(fm.isNew),
      order: typeof fm.order === 'number' ? fm.order : 99,
    };
  });

  chapters.sort((a, b) => a.order - b.order);
  cachedChapters = chapters;
  return chapters;
}

export function getChapterBySlug(slug?: string[]): CourseChapter | undefined {
  const key = (slug ?? []).join('/');
  return getAllChapters().find((ch) => ch.slug.join('/') === key);
}

export function getChapterNeighbors(slug?: string[]): {
  prev: CourseChapter | null;
  next: CourseChapter | null;
} {
  const all = getAllChapters();
  const key = (slug ?? []).join('/');
  const idx = all.findIndex((ch) => ch.slug.join('/') === key);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}

export function getCourseGroups(): CoursePartGroup[] {
  const chapters = getAllChapters();
  return PART_DEFINITIONS.map((def) => ({
    id: def.id,
    title: def.title,
    subtitle: def.subtitle,
    chapters: chapters.filter(def.match),
  })).filter((group) => group.chapters.length > 0);
}
