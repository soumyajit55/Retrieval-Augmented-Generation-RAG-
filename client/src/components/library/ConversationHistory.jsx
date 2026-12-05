import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import { formatShortRelativeTime } from './fileTypeHelpers';
import { SearchHighlight } from './FileTypeVisuals';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

/**
 * Full conversation history list grouped by time buckets (Today, Yesterday, Previous 7 days, Earlier).
 */
export default function ConversationHistory({
  groupedConversations = [],
  searchQuery = '',
  onContinueConversation,
  onResetSearch,
}) {
  const prefersReducedMotion = useReducedMotion();

  if (groupedConversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-[14px] border border-outline bg-surface-container-low px-6 py-12 text-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full border border-outline bg-surface-container text-accent">
          <MessageSquare className="h-5 w-5" />
        </div>
        <h2 className="font-headline text-[20px] font-medium text-on-surface">
          {searchQuery ? 'No matching conversations' : 'No conversations yet'}
        </h2>
        <p className="max-w-md font-body text-[14px] text-on-surface-variant">
          {searchQuery
            ? 'Try a different keyword or reset your search filter.'
            : 'Start a question about any document in Chatbot and it will appear here for easy review.'}
        </p>
        {searchQuery ? (
          <button
            type="button"
            onClick={onResetSearch}
            className="mt-1 inline-flex min-h-[38px] items-center justify-center rounded-[8px] border border-outline bg-surface-container px-4 py-1.5 font-label text-[13px] font-medium text-on-surface hover:bg-surface-container-high cursor-pointer"
          >
            Reset search
          </button>
        ) : (
          <Link
            to="/chat"
            className="mt-1 inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[8px] bg-primary px-4 py-2 font-label text-[13.5px] font-medium text-on-primary transition-colors hover:bg-on-accent-container"
          >
            <span>Open Chatbot</span>
            <span aria-hidden="true">→</span>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7">
      {groupedConversations.map((group) => (
        <section key={group.label} className="flex flex-col gap-3">
          <h2 className="font-label text-[11.5px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            {group.label}
          </h2>
          <div className="divide-y divide-outline-variant overflow-hidden rounded-[12px] border border-outline bg-surface-container-low">
            {group.items.map((conversation, index) => {
              const sourceLabel = conversation.fileNames?.length
                ? conversation.fileNames.join(', ')
                : (conversation.fileName || 'Saved material');
              const turnCount = conversation.messages?.length || 1;
              const previewPrompt = conversation.lastQuestion || conversation.firstQuestion || 'Open thread';

              return (
                <motion.article
                  key={conversation.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReducedMotion ? 0.01 : 0.2,
                    delay: prefersReducedMotion ? 0 : Math.min(index * 0.03, 0.12),
                    ease: EDITORIAL_EASE,
                  }}
                  className="flex flex-col justify-between gap-4 p-4 transition-colors duration-150 hover:bg-surface-container sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-title text-[15.5px] font-medium text-on-surface">
                        <SearchHighlight text={conversation.title} query={searchQuery} />
                      </h3>
                      {turnCount > 1 && (
                        <span className="rounded-full border border-outline bg-surface-container px-2 py-0.5 font-mono text-[11px] text-on-surface-variant">
                          {turnCount} turns
                        </span>
                      )}
                    </div>
                    <p className="line-clamp-2 font-body text-[13.5px] text-on-surface-variant">
                      “<SearchHighlight text={previewPrompt} query={searchQuery} />”
                    </p>
                    <span className="truncate font-mono text-[12px] text-on-surface-variant">
                      <SearchHighlight text={sourceLabel} query={searchQuery} /> ·{' '}
                      {formatShortRelativeTime(conversation.updatedAt || conversation.createdAt)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => onContinueConversation(conversation)}
                    className="inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 self-start rounded-[8px] border border-outline bg-surface-container-low px-4 py-1.5 font-label text-[12.5px] font-medium text-accent transition-colors duration-150 hover:bg-surface-container-high sm:self-center cursor-pointer"
                  >
                    Continue chat →
                  </button>
                </motion.article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
