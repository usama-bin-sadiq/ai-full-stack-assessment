'use client';

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  content: string;
  className?: string;
}

export function MarkdownView({ content, className = '' }: Props) {
  return (
    <div className={`overflow-y-auto scroll-y light ${className}`}>
      <div className="prose-muse text-[14px] leading-7 text-ink-2 pr-2">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            p: ({ children }) => <p className="mb-3 last:mb-0 whitespace-pre-wrap">{children}</p>,
            h1: ({ children }) => <h1 className="font-display text-2xl text-ink mt-4 mb-3 first:mt-0">{children}</h1>,
            h2: ({ children }) => <h2 className="font-display text-xl text-ink mt-4 mb-2 first:mt-0">{children}</h2>,
            h3: ({ children }) => <h3 className="text-base font-semibold text-ink mt-3 mb-2 first:mt-0">{children}</h3>,
            ul: ({ children }) => <ul className="list-disc pl-5 mb-3 space-y-1">{children}</ul>,
            ol: ({ children }) => <ol className="list-decimal pl-5 mb-3 space-y-1">{children}</ol>,
            li: ({ children }) => <li className="whitespace-pre-wrap">{children}</li>,
            blockquote: ({ children }) => (
              <blockquote className="border-l-2 border-line-strong pl-4 my-3 text-ink-3 italic">{children}</blockquote>
            ),
            code: ({ children, className }) => {
              const block = typeof className === 'string' && className.includes('language-');
              if (block) {
                return <code className="block whitespace-pre-wrap font-mono text-[13px]">{children}</code>;
              }
              return <code className="px-1 py-0.5 bg-bg border border-line rounded text-[12px] font-mono">{children}</code>;
            },
            pre: ({ children }) => (
              <pre className="bg-bg border border-line rounded-lg p-4 my-3 overflow-x-auto text-[13px] leading-6">{children}</pre>
            ),
            hr: () => <hr className="my-4 border-line" />,
            a: ({ href, children }) => (
              <a href={href} className="text-accent underline underline-offset-2" target="_blank" rel="noreferrer">
                {children}
              </a>
            ),
            strong: ({ children }) => <strong className="font-semibold text-ink">{children}</strong>,
            table: ({ children }) => <div className="overflow-x-auto my-3"><table className="min-w-full text-sm border-collapse">{children}</table></div>,
            th: ({ children }) => <th className="text-left border-b border-line-strong px-2 py-1.5 text-ink font-medium">{children}</th>,
            td: ({ children }) => <td className="border-b border-line px-2 py-1.5 align-top">{children}</td>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  );
}
