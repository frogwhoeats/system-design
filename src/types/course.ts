import type { ReactNode } from 'react';

export type CourseTrack = 'curriculum' | 'blueprints' | 'reference';
export type CourseLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface CourseChapter {
  slug: string[];
  url: string;
  filePath: string;
  title: string;
  description: string;
  chapter: string;
  part: string;
  track: CourseTrack;
  category: string;
  level: CourseLevel;
  readTime: string;
  diagram: string;
  badge?: string;
  popular?: boolean;
  isNew?: boolean;
  order: number;
}

export interface CoursePartGroup {
  id: string;
  title: string;
  subtitle: string;
  chapters: CourseChapter[];
}

export interface TocHeading {
  title: ReactNode;
  text: string;
  url: string;
  depth: number;
}

export interface DiagramMeta {
  id: string;
  title: string;
  caption: string;
  accentLabel: string;
}
