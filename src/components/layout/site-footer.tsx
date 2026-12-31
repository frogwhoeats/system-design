import React from 'react';
import Link from 'next/link';
import { siteConfig } from '@/config/site';

export function SiteFooter() {
  return (
    <footer className="mt-auto w-full bg-canvas border-t border-hairline-soft">
      <div className="mx-auto max-w-[1280px] px-6 sm:px-10 lg:px-12 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pb-10 border-b border-hairline-soft">
          <div>
            <h3 className="text-[16px] font-medium text-ink mb-4">Curriculum</h3>
            <ul className="space-y-2.5 text-[14px] text-ink">
              <li><Link href="/docs" className="hover:underline">Course Overview</Link></li>
              <li><Link href="/docs/01-foundations/01-how-the-internet-works" className="hover:underline">Part 1 · Foundations</Link></li>
              <li><Link href="/docs/02-scaling/01-load-balancing-and-api-gateway" className="hover:underline">Part 2 · Scaling &amp; Traffic</Link></li>
              <li><Link href="/docs/03-data-and-messaging/01-databases-sql-vs-nosql" className="hover:underline">Part 3 · Data &amp; Messaging</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[16px] font-medium text-ink mb-4">Blueprints</h3>
            <ul className="space-y-2.5 text-[14px] text-ink">
              <li><Link href="/docs/04-case-studies/01-rate-limiter" className="hover:underline">Distributed Rate Limiter</Link></li>
              <li><Link href="/docs/04-case-studies/02-url-shortener" className="hover:underline">URL Shortener</Link></li>
              <li><Link href="/docs/04-case-studies/03-chat-system" className="hover:underline">Real-Time Chat System</Link></li>
              <li><Link href="/docs/04-case-studies/04-news-feed-and-notifications" className="hover:underline">News Feed &amp; Notifications</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-[16px] font-medium text-ink mb-4">Open Source</h3>
            <ul className="space-y-2.5 text-[14px] text-ink">
              <li><Link href="/docs/05-reference/01-latency-and-numbers" className="hover:underline">Latency Cheat Sheet</Link></li>
              <li><Link href="/docs/05-reference/02-trade-offs-cheatsheet" className="hover:underline">Trade-Offs Matrix</Link></li>
              <li><a href={siteConfig.githubUrl} target="_blank" rel="noreferrer" className="hover:underline">GitHub Repository</a></li>
              <li><a href={`${siteConfig.githubUrl}/issues`} target="_blank" rel="noreferrer" className="hover:underline">Suggest a Chapter</a></li>
            </ul>
          </div>
        </div>
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[13px] text-muted">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>© 2026 {siteConfig.appName}</span>
            <span>·</span>
            <span>MIT License</span>
            <span>·</span>
            <span>Pure Markdown Course</span>
          </div>
          <div className="flex items-center gap-4 font-medium text-ink">
            <span>English (US)</span>
            <a href={siteConfig.githubUrl} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">
              github.com/{siteConfig.git.user}/{siteConfig.git.repo}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
