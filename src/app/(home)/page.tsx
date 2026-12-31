import type { Metadata } from 'next';
import { getAllChapters } from '@/lib/course/repository';
import { HomeClient } from '@/components/home/home-client';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: {
    absolute: siteConfig.homeTitle,
  },
  description: siteConfig.description,
};

export default function HomePage() {
  const chapters = getAllChapters();
  return <HomeClient chapters={chapters} />;
}
