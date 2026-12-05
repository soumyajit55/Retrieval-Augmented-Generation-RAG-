import { motion, useReducedMotion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import { formatShortRelativeTime } from './fileTypeHelpers';
import { SearchHighlight } from './FileTypeVisuals';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Interactive conversation resume card rendered in the "Continue studying" strip.
 */
export default function ConversationCard({
  conversation,
  searchQuery = '',
  index = 0,
  onContinue,
}) {
  const prefersReducedMotion = useReducedMotion();
  const sourceLabel = conversation.fileNames?.length > 1
    ? `${conversation.fileNames.length} source files`
    : (conversation.fileNames?.[0] || conversation.fileName || 'Saved study material');

  const previewQuestion = conversation.lastQuestion || conversation.firstQuestion || 'View saved answer';
  const relativeTime = formatShortRelativeTime(conversation.updatedAt || conversation.createdAt);

  return (
    <motion.button
      type="button"
      onClick={() => onContinue(conversation)}
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.24,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.05, 0.15),
        ease: EDITORIAL_EASE,
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      className="group flex h-full w-full flex-col justify-between gap-3 rounded-[12px] border border-outline bg-surface-container-low p-4 text-left transition-colors duration-150 hover:bg-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent cursor-pointer"
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-start gap-2 font-title text-[15.5px] leading-[1.35] font-medium text-on-surface">
            <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <span className="line-clamp-1">
              <SearchHighlight text={conversation.title} query={searchQuery} />
            </span>
          </span>
        </div>
        <p className="line-clamp-2 font-body text-[13px] leading-[1.5] text-on-surface-variant">
          “<SearchHighlight text={previewQuestion} query={searchQuery} />”
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2.5">
        <span className="truncate font-mono text-[11.5px] text-on-surface-variant">
          {sourceLabel} · {relativeTime}
        </span>
        <span className="shrink-0 font-label text-[12px] font-medium text-accent transition-transform duration-150 group-hover:translate-x-0.5">
          Continue chat →
        </span>
      </div>
    </motion.button>
  );
}
