import { useState } from 'react';
import { BookOpen, Check, Copy } from 'lucide-react';

/**
 * Copy response & Sources toggle strip displayed below completed AI turns.
 */
export default function MessageActions({
  answerText = '',
  citations = [],
  isSourcesExpanded = false,
  onToggleSources,
}) {
  const [copied, setCopied] = useState(false);

  const uniqueDocCount = new Set(
    citations.map((c) => c.source_file || c.source).filter(Boolean),
  ).size;
  const displayDocCount = uniqueDocCount || citations.length;

  const handleCopy = async () => {
    if (!answerText) return;
    try {
      await navigator.clipboard.writeText(answerText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard permission fallback ignored
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1 pt-1">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy response"
        title="Copy response"
        className="inline-flex min-h-[32px] items-center gap-1.5 rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface cursor-pointer"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-accent" />
            <span className="text-accent">Copied</span>
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            <span>Copy</span>
          </>
        )}
      </button>

      {citations.length > 0 && (
        <button
          type="button"
          onClick={onToggleSources}
          aria-expanded={isSourcesExpanded}
          className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-[6px] px-2.5 py-1 font-label text-[12px] font-medium transition-colors duration-120 cursor-pointer ${
            isSourcesExpanded
              ? 'bg-accent-container/60 text-accent'
              : 'text-accent hover:bg-surface-container'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>
            {isSourcesExpanded
              ? 'Hide sources'
              : `Sources · ${displayDocCount} ${displayDocCount === 1 ? 'document' : 'documents'}`}
          </span>
        </button>
      )}
    </div>
  );
}
