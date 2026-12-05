import { Children, cloneElement, isValidElement, memo, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import 'katex/dist/katex.min.css';
import { Check, Copy } from 'lucide-react';
import CitationReference from './CitationReference';

function CodeBlock({ language, codeString }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="my-3 overflow-hidden rounded-[10px] border border-outline bg-surface-container-low">
      <div className="flex items-center justify-between border-b border-outline-variant bg-surface-container px-3.5 py-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-on-surface-variant">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 font-label text-[11.5px] font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-accent" />
              <span className="text-accent">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" />
              <span>Copy code</span>
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto p-4">
        <pre className="m-0 font-mono text-[13px] leading-[1.6] text-on-surface">
          <code>{codeString}</code>
        </pre>
      </div>
    </div>
  );
}

function injectCitations(children, citations, onOpenCitation) {
  if (!citations || citations.length === 0) return children;

  return Children.map(children, (child) => {
    if (typeof child === 'string') {
      const parts = child.split(/(\[\d+\])/g);
      if (parts.length === 1) return child;

      return parts.map((part, idx) => {
        const match = part.match(/^\[(\d+)\]$/);
        if (match) {
          const num = Number(match[1]);
          const matchedCitation = citations.find((c) => c.ref_number === num) || citations[num - 1];
          if (matchedCitation) {
            return (
              <CitationReference
                key={`cit-${idx}-${num}`}
                number={num}
                citation={matchedCitation}
                onOpenCitation={onOpenCitation}
              />
            );
          }
        }
        return part;
      });
    }

    if (isValidElement(child) && child.props?.children) {
      return cloneElement(child, {
        ...child.props,
        children: injectCitations(child.props.children, citations, onOpenCitation),
      });
    }

    return child;
  });
}

/**
 * Safe GFM + LaTeX Markdown renderer with scrollable tables, copyable code blocks,
 * and interactive inline citation pills ([1], [2]).
 */
const MarkdownRenderer = memo(function MarkdownRenderer({
  content = '',
  citations = [],
  onOpenCitation,
  showStreamingCursor = false,
}) {
  const renderedContent = showStreamingCursor && content ? `${content} ▍` : content;
  const components = useMemo(() => ({
    p: ({ children }) => <p>{injectCitations(children, citations, onOpenCitation)}</p>,
    li: ({ children }) => <li>{injectCitations(children, citations, onOpenCitation)}</li>,
    blockquote: ({ children }) => (
      <blockquote>{injectCitations(children, citations, onOpenCitation)}</blockquote>
    ),
    td: ({ children }) => <td>{injectCitations(children, citations, onOpenCitation)}</td>,
    table: ({ children }) => (
      <div className="sb-markdown-table-wrap">
        <table>{children}</table>
      </div>
    ),
    a: ({ href, children }) => (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent underline underline-offset-2 hover:text-on-accent-container"
      >
        {children}
      </a>
    ),
    pre: ({ children }) => {
      const codeEl = Children.toArray(children).find((el) => isValidElement(el));
      const className = codeEl?.props?.className || '';
      const langMatch = className.match(/language-([\w-]+)/);
      const rawText = String(codeEl?.props?.children || '').replace(/\n$/, '');
      return <CodeBlock language={langMatch?.[1] || ''} codeString={rawText} />;
    },
    code: ({ className, children, ...props }) => {
      const isInline = !className;
      if (isInline) {
        return (
          <code
            className="rounded-[5px] border border-outline-variant bg-surface-container px-1.5 py-0.5 font-mono text-[13px] text-accent"
            {...props}
          >
            {children}
          </code>
        );
      }
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
  }), [citations, onOpenCitation]);

  return (
    <div className="sb-markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={components}
      >
        {renderedContent}
      </ReactMarkdown>
    </div>
  );
});

export default MarkdownRenderer;
