import React from 'react';
import Link from 'next/link';
import type { MDXComponents } from 'mdx/types';
import { DiagramBlock } from '@/components/mdx/diagram-block';
import { CodeBlock } from '@/components/mdx/code-block';

export function getMDXComponents(components?: MDXComponents): MDXComponents {
  return {
    pre: ({ title, children, ...rest }: React.HTMLAttributes<HTMLPreElement> & { title?: string }) => {
      if (typeof title === 'string' && title.startsWith('diagram:')) {
        const diagramId = title.slice('diagram:'.length).trim();
        return <DiagramBlock id={diagramId}>{children}</DiagramBlock>;
      }
      return (
        <CodeBlock title={title} {...rest}>
          {children}
        </CodeBlock>
      );
    },
    table: ({ children, ...rest }: React.TableHTMLAttributes<HTMLTableElement>) => (
      <div className="my-6 rounded-[14px] border border-hairline bg-canvas overflow-x-auto">
        <table {...rest}>{children}</table>
      </div>
    ),
    a: ({ href = '', children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
      if (href.startsWith('/')) {
        return (
          <Link href={href} {...rest}>
            {children}
          </Link>
        );
      }
      return (
        <a
          href={href}
          target={href.startsWith('http') ? '_blank' : undefined}
          rel={href.startsWith('http') ? 'noreferrer' : undefined}
          {...rest}
        >
          {children}
        </a>
      );
    },
    ...components,
  };
}

export const useMDXComponents = getMDXComponents;
