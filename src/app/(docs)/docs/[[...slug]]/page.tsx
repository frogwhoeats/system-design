import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { source } from '@/lib/docs/source';
import { normalizeToc } from '@/lib/docs/toc';
import {
  getAllChapters,
  getChapterBySlug,
  getChapterNeighbors,
  getCourseGroups,
} from '@/lib/course/repository';
import { getMDXComponents } from '@/components/mdx/mdx-components';
import { CourseReaderShell } from '@/components/reader/course-reader-shell';

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  const chapter = getChapterBySlug(params.slug);
  if (!chapter) notFound();

  const { body: MDX, toc } = await page.data.load();
  const groups = getCourseGroups();
  const allChapters = getAllChapters();
  const { prev, next } = getChapterNeighbors(params.slug);

  const serializableToc = normalizeToc(toc).map(({ text, url, depth }) => ({
    text,
    url,
    depth,
  }));

  return (
    <CourseReaderShell
      chapter={chapter}
      groups={groups}
      allChapters={allChapters}
      prev={prev}
      next={next}
      toc={serializableToc}
    >
      <MDX components={getMDXComponents()} />
    </CourseReaderShell>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<'/docs/[[...slug]]'>,
): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
