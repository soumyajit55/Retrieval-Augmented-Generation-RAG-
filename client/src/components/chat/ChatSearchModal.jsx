import { useEffect, useMemo, useState } from 'react';
import { Dialog, Portal } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { MessageSquare, Search } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import { formatUploadedDate } from '../library/fileTypeHelpers';
import { SearchHighlight } from '../library/FileTypeVisuals';

/**
 * Command-palette modal to search across conversation titles, messages, and linked filenames.
 * Supports keyboard navigation (↑/↓/Enter/Esc).
 */
export default function ChatSearchModal({
  isOpen,
  onClose,
  conversations = [],
  onSelectConversation,
}) {
  const { modalTransition } = useChatAnimation();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return conversations.slice(0, 8);

    return conversations.filter((conv) => {
      const haystack = [
        conv.title,
        conv.fileName,
        ...(conv.fileNames || []),
        ...(conv.messages || []).map((m) => `${m.question || ''} ${m.answer || ''}`),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [conversations, query]);

  const safeActiveIndex = matches.length > 0 ? Math.min(activeIndex, matches.length - 1) : 0;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (event) => {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        setActiveIndex((current) => (matches.length ? (current + 1) % matches.length : 0));
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        setActiveIndex((current) =>
          matches.length ? (current - 1 + matches.length) % matches.length : 0);
      } else if (event.key === 'Enter' && matches[safeActiveIndex]) {
        event.preventDefault();
        onSelectConversation?.(matches[safeActiveIndex]);
        setQuery('');
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, matches, safeActiveIndex, onSelectConversation, onClose]);

  const handleClose = () => {
    setQuery('');
    setActiveIndex(0);
    onClose?.();
  };

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(details) => {
        if (!details.open) handleClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px]" />
        <Dialog.Positioner className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24">
          <Dialog.Content
            asChild
            className="flex w-full max-w-2xl flex-col overflow-hidden rounded-[14px] border border-outline bg-surface-container shadow-2xl outline-none"
          >
            <motion.div
              initial={modalTransition.initial}
              animate={modalTransition.animate}
              exit={modalTransition.exit}
              transition={modalTransition.transition}
            >
              <Dialog.Title className="sr-only">Search chat history</Dialog.Title>

              {/* Search Input Header */}
              <div className="flex items-center gap-3 border-b border-outline px-4 py-3">
                <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <input
                  type="search"
                  autoFocus
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Search conversations, questions, or source filenames..."
                  aria-label="Search conversations"
                  className="sb-plain-input flex-1 border-0 bg-transparent p-1 font-body text-[15px] text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0"
                />
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-[6px] border border-outline bg-surface-container-low px-2 py-1 font-mono text-[11.5px] text-on-surface-variant hover:text-on-surface cursor-pointer"
                >
                  Esc
                </button>
              </div>

              {/* Matching Conversations List */}
              <div className="flex max-h-[380px] flex-col gap-2 overflow-y-auto p-3">
                <span className="px-2 font-label text-[11px] font-medium uppercase tracking-[0.07em] text-on-surface-variant">
                  {query.trim() ? 'Matching conversations' : 'Recent conversations'}
                </span>

                {matches.length === 0 ? (
                  <div className="flex flex-col items-center gap-2 py-10 text-center">
                    <MessageSquare className="h-5 w-5 text-on-surface-variant/70" />
                    <p className="font-body text-[14px] text-on-surface-variant">
                      No conversations match “{query.trim()}”.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1">
                    {matches.map((conv, index) => {
                      const isHighlighted = index === safeActiveIndex;
                      const previewQuestion = conv.lastQuestion || conv.firstQuestion || 'Open conversation';
                      const sourceText = conv.fileNames?.length
                        ? conv.fileNames.join(', ')
                        : (conv.fileName || '');

                      return (
                        <button
                          key={conv.id}
                          type="button"
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => {
                            onSelectConversation?.(conv);
                            handleClose();
                          }}
                          className={`flex w-full flex-col gap-1 rounded-[8px] border p-3 text-left transition-colors duration-120 cursor-pointer ${
                            isHighlighted
                              ? 'border-accent/40 bg-accent-container/40'
                              : 'border-transparent hover:bg-surface-container-high'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="line-clamp-1 font-title text-[15px] font-medium text-on-surface">
                              <SearchHighlight text={conv.title} query={query} />
                            </span>
                            <span className="shrink-0 font-mono text-[11.5px] text-on-surface-variant">
                              {formatUploadedDate(conv.updatedAt || conv.createdAt)}
                            </span>
                          </div>
                          {previewQuestion && (
                            <p className="line-clamp-1 font-body text-[13px] text-on-surface-variant">
                              “<SearchHighlight text={previewQuestion} query={query} />”
                            </p>
                          )}
                          {sourceText && (
                            <span
                              className={`truncate font-mono text-[11.5px] ${
                                isHighlighted ? 'text-accent' : 'text-on-surface-variant'
                              }`}
                            >
                              <SearchHighlight text={sourceText} query={query} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer Shortcut Hint */}
              <div className="flex items-center justify-between border-t border-outline-variant bg-surface-container-low px-4 py-2.5 font-mono text-[11.5px] text-on-surface-variant">
                <span>↑↓ to navigate · ↵ to open</span>
                <span>
                  {matches.length} {matches.length === 1 ? 'thread' : 'threads'}
                </span>
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
