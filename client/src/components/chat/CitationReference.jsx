import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileTypeIcon } from '../library/FileTypeVisuals';
import { useChatAnimation } from '../../hooks/useChatAnimation';

/**
 * Compact numbered inline citation button ([1], [2]) with hover/focus snippet preview card
 * matching Stitch Screen 05.
 */
export default function CitationReference({
  number,
  citation,
  onOpenCitation,
}) {
  const { dropdownTransition } = useChatAnimation();
  const [isOpen, setIsOpen] = useState(false);

  const sourceFile = citation?.source_file || citation?.source || `Source ${number}`;
  const snippet = citation?.text_snippet || citation?.content || citation?.snippet || '';
  const hasDocRef = Boolean(citation?.document_id || sourceFile);

  return (
    <span
      className="relative inline-block align-baseline mx-0.5"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onClick={() => onOpenCitation?.(citation, number - 1)}
        aria-label={`Citation ${number}: ${sourceFile}`}
        className="inline-flex items-center justify-center rounded-[4px] bg-accent-container px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-accent transition-colors duration-120 hover:bg-accent hover:text-on-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
      >
        [{number}]
      </button>

      <AnimatePresence>
        {isOpen && snippet && (
          <motion.div
            role="tooltip"
            initial={dropdownTransition.initial}
            animate={dropdownTransition.animate}
            exit={dropdownTransition.exit}
            transition={dropdownTransition.transition}
            className="absolute bottom-full left-0 z-40 mb-2 w-72 sm:w-80 rounded-[12px] border border-accent/50 bg-surface-container p-3.5 shadow-2xl pointer-events-auto"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11.5px] text-accent">
                <FileTypeIcon document={{ name: sourceFile }} className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  [{number}] {sourceFile}
                </span>
              </span>
              {hasDocRef && (
                <button
                  type="button"
                  onMouseDown={(event) => {
                    event.preventDefault();
                    onOpenCitation?.(citation, number - 1);
                  }}
                  className="shrink-0 font-label text-[11.5px] font-medium text-accent hover:underline cursor-pointer"
                >
                  Open source →
                </button>
              )}
            </div>
            <p className="line-clamp-4 font-body text-[12.5px] leading-relaxed text-on-surface-variant">
              “{snippet}”
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
