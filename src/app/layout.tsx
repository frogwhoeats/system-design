import type { Metadata } from 'next';
import './globals.css';
import { siteConfig } from '@/config/site';
import { CourseProgressProvider } from '@/providers/course-progress-provider';

export const metadata: Metadata = {
  title: {
    default: siteConfig.homeTitle,
    template: `%s | ${siteConfig.appName}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-canvas text-ink font-sans antialiased flex flex-col">
        <CourseProgressProvider>{children}</CourseProgressProvider>
      </body>
    </html>
  );
}
