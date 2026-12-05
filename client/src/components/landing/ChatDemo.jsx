import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, FileText } from 'lucide-react';
import BrandMark from '../BrandMark';

export default function ChatDemo() {
  const [citationOpen, setCitationOpen] = useState(true);
  const prefersReducedMotion = useReducedMotion();

  const toggleCitation = () => setCitationOpen((prev) => !prev);

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="relative rounded-[18px] border border-outline bg-surface-container preview-shadow overflow-hidden transition-colors duration-150"
      aria-label="Interactive example conversation with expandable source citation"
    >
      {/* Panel Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-outline bg-surface-container-low">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileText className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
          <span className="font-label text-[14px] font-medium text-on-surface break-words">
            Operating Systems.pdf
          </span>
        </div>
        <span className="font-label text-[12px] font-medium text-accent border border-outline bg-surface-container px-2.5 py-0.5 rounded-[6px] shrink-0">
          Example
        </span>
      </header>

      {/* Conversation Body */}
      <div className="p-5 sm:p-6 flex flex-col gap-5">
        {/* User Question */}
        <div className="flex flex-col gap-1.5">
          <span className="font-label text-[12px] font-medium uppercase tracking-wider text-on-surface-variant">
            Question
          </span>
          <p className="font-title text-[19px] sm:text-[20px] leading-[28px] tracking-[-0.01em] font-medium text-on-surface">
            Why does a page fault happen?
          </p>
        </div>

        <div className="border-t border-outline" />

        {/* Second Brain Answer */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center gap-2">
            <BrandMark className="w-4 h-4 text-accent shrink-0" />
            <span className="font-label text-[12px] font-medium uppercase tracking-wider text-accent">
              Second Brain
            </span>
          </div>

          <p className="font-body text-[15px] leading-[24px] text-on-surface">
            A page fault happens when a program tries to access a page that isn&apos;t in physical
            memory. The operating system handles the fault and can load the page if the access is
            valid.
            <button
              type="button"
              onClick={toggleCitation}
              aria-expanded={citationOpen}
              aria-controls="demo-citation-panel"
              title={citationOpen ? 'Hide source excerpt' : 'Show source excerpt'}
              className="inline-flex items-center justify-center font-mono text-[12px] font-medium text-accent bg-accent-container border border-accent/40 px-1.5 py-0.5 rounded-[6px] ml-1.5 align-baseline cursor-pointer transition-all duration-150 hover:bg-surface-container-high hover:border-accent active:scale-95"
            >
              [1]
            </button>
          </p>
        </div>

        {/* Interactive Expandable Source Citation */}
        <div className="rounded-[8px] border border-outline bg-surface-container-low overflow-hidden transition-colors duration-150">
          <button
            type="button"
            onClick={toggleCitation}
            aria-expanded={citationOpen}
            aria-controls="demo-citation-panel"
            className="w-full min-h-[44px] px-4 py-2.5 flex items-center justify-between gap-3 text-left transition-colors duration-150 hover:bg-surface-container-high cursor-pointer"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[12px] font-medium text-accent shrink-0">[1]</span>
              <span className="font-label text-[12px] font-medium text-on-surface break-words">
                Operating Systems.pdf
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-accent shrink-0 whitespace-nowrap">
              <span>{citationOpen ? 'Hide source' : 'Show source'}</span>
              <motion.span
                animate={{ rotate: citationOpen ? 180 : 0 }}
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                className="inline-flex"
              >
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              </motion.span>
            </span>
          </button>

          <AnimatePresence initial={false}>
            {citationOpen && (
              <motion.div
                id="demo-citation-panel"
                initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 pt-3 border-t border-outline bg-surface/55 flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-medium text-on-surface-variant">
                    Source excerpt
                  </span>
                  <blockquote className="font-body text-[13px] leading-[20px] text-on-surface-variant m-0">
                    &ldquo;If a referenced page is absent from main memory,{' '}
                    <mark className="bg-accent-container text-on-accent-container px-1.5 py-0.5 rounded-[6px] font-medium">
                      the hardware raises a page fault
                    </mark>
                    .&rdquo;
                  </blockquote>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
}
