import { AnimatePresence, motion } from 'framer-motion';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import { FileTypeIcon } from '../library/FileTypeVisuals';

/**
 * Expandable source citation panel rendered beneath an AssistantMessage (Stitch Screen 05).
 */
export default function SourcesPanel({
  citations = [],
  isExpanded = false,
  onCollapse,
  onPreviewCitation,
}) {
  const { accordionTransition } = useChatAnimation();

  if (!Array.isArray(citations) || citations.length === 0) {
    return null;
  }

  const uniqueDocNames = Array.from(
    new Set(citations.map((c) => c.source_file || c.source).filter(Boolean)),
  );
  const docsCount = uniqueDocNames.length || citations.length;

  return (
    <AnimatePresence initial={false}>
      {isExpanded && (
        <motion.section
          aria-label="Sources"
          initial={accordionTransition.initial}
          animate={accordionTransition.animate}
          exit={accordionTransition.exit}
          transition={accordionTransition.transition}
          className="overflow-hidden rounded-[12px] border border-outline bg-surface-container-low"
        >
          <header className="flex items-center justify-between border-b border-outline-variant bg-surface-container px-4 py-2.5">
            <span className="font-label text-[13.5px] font-medium text-on-surface">
              Sources · {docsCount} {docsCount === 1 ? 'document' : 'documents'} ({citations.length}{' '}
              {citations.length === 1 ? 'passage' : 'passages'})
            </span>
            <button
              type="button"
              onClick={onCollapse}
              className="font-label text-[12px] font-medium text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              Collapse
            </button>
          </header>

          <div className="divide-y divide-outline-variant">
            {citations.map((citation, index) => {
              const num = citation.ref_number || index + 1;
              const sourceFile = citation.source_file || citation.source || `Source ${num}`;
              const snippet = citation.text_snippet || citation.content || citation.snippet || '';
              const scorePct = typeof citation.similarity_score === 'number'
                ? `${Math.round(citation.similarity_score * 100)}% match`
                : null;

              return (
                <div key={`${index}-${sourceFile}`} className="flex flex-col gap-2 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="rounded-[4px] bg-accent-container px-1.5 py-0.5 font-mono text-[11.5px] text-accent">
                        [{num}]
                      </span>
                      <FileTypeIcon document={{ name: sourceFile }} className="h-4 w-4 shrink-0" />
                      <span className="truncate font-title text-[14.5px] font-medium text-on-surface">
                        {sourceFile}
                      </span>
                      {scorePct && (
                        <span className="hidden sm:inline font-mono text-[11px] text-on-surface-variant">
                          {scorePct}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onPreviewCitation?.(citation, index)}
                      className="shrink-0 font-label text-[12px] font-medium text-accent hover:underline cursor-pointer"
                    >
                      Preview document →
                    </button>
                  </div>

                  {snippet && (
                    <p className="pl-0 sm:pl-8 font-body text-[13px] leading-relaxed text-on-surface-variant">
                      “{snippet}”
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
