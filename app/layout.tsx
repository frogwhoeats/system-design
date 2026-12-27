import type { Metadata } from 'next';
import { RootProvider } from 'fumadocs-ui/provider/next';
import './globals.css';
import { JetBrains_Mono } from 'next/font/google';
import { appName } from '@/lib/shared';

const jetBrain = JetBrains_Mono({
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: { default: appName, template: `%s | ${appName}` },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={jetBrain.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider>{children}</RootProvider>
      </body>
    </html>
  );
}
