import { useState } from 'react';
import { Menu, Portal } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { Check, MoreHorizontal, Pencil, Pin, PinOff, Trash2, X } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';

/**
 * Single conversation row inside ChatSidebar supporting active pill animation,
 * inline rename, pin/unpin, and delete actions via Chakra Menu.
 */
export default function ChatHistoryItem({
  conversation,
  isActive = false,
  layoutScope = 'desktop',
  onSelect,
  onRename,
  onTogglePin,
  onDelete,
}) {
  const { activePillTransition, dropdownTransition } = useChatAnimation();
  const [isRenaming, setIsRenaming] = useState(false);
  const [draftTitle, setDraftTitle] = useState(conversation.title || '');

  const handleStartRename = () => {
    setDraftTitle(conversation.title || '');
    setIsRenaming(true);
  };

  const handleSaveRename = async () => {
    const trimmed = draftTitle.trim();
    if (!trimmed || trimmed === conversation.title) {
      setIsRenaming(false);
      return;
    }
    await onRename?.(conversation.id, trimmed);
    setIsRenaming(false);
  };

  if (isRenaming) {
    return (
      <div className="flex items-center gap-1 rounded-[8px] border border-accent bg-surface-container px-2 py-1.5">
        <input
          type="text"
          autoFocus
          value={draftTitle}
          onChange={(event) => setDraftTitle(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleSaveRename();
            } else if (event.key === 'Escape') {
              setIsRenaming(false);
            }
          }}
          aria-label="Conversation title"
          className="sb-plain-input min-w-0 flex-1 border-0 bg-transparent text-[13px] text-on-surface focus:outline-none"
        />
        <button
          type="button"
          onClick={handleSaveRename}
          aria-label="Save title"
          className="inline-flex h-6 w-6 items-center justify-center rounded text-accent hover:bg-surface-container-high cursor-pointer"
        >
          <Check className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setIsRenaming(false)}
          aria-label="Cancel rename"
          className="inline-flex h-6 w-6 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`group relative flex items-center justify-between gap-1 rounded-[8px] px-2.5 py-2 transition-colors duration-150 ${
        isActive
          ? 'text-accent font-medium'
          : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
      }`}
    >
      {isActive && (
        <motion.span
          layoutId={`chat-sidebar-active-${layoutScope}`}
          transition={activePillTransition}
          className="absolute inset-0 rounded-[8px] border border-outline bg-accent-container/60"
        />
      )}

      <button
        type="button"
        onClick={() => onSelect(conversation)}
        title={conversation.title}
        className="relative z-10 flex min-w-0 flex-1 items-center gap-2 text-left text-[13px] cursor-pointer focus-visible:outline-none"
      >
        {conversation.pinned && (
          <Pin className="h-3 w-3 shrink-0 text-accent" aria-label="Pinned" />
        )}
        <span className="truncate">{conversation.title}</span>
      </button>

      <div className="relative z-10 shrink-0 opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-within:opacity-100 transition-opacity duration-120">
        <Menu.Root positioning={{ placement: 'bottom-end', gutter: 4 }}>
          <Menu.Trigger asChild>
            <button
              type="button"
              aria-label={`Options for ${conversation.title}`}
              onClick={(event) => event.stopPropagation()}
              className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
            >
              <MoreHorizontal className="h-3.5 w-3.5" />
            </button>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner className="z-50">
              <Menu.Content
                asChild
                className="min-w-[164px] rounded-[10px] border border-outline bg-surface-container p-1.5 shadow-2xl outline-none"
              >
                <motion.div
                  initial={dropdownTransition.initial}
                  animate={dropdownTransition.animate}
                  exit={dropdownTransition.exit}
                  transition={dropdownTransition.transition}
                >
                  <Menu.Item
                    value="rename"
                    onClick={handleStartRename}
                    className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 font-label text-[13px] text-on-surface hover:bg-surface-container-high cursor-pointer outline-none"
                  >
                    <Pencil className="h-3.5 w-3.5 text-on-surface-variant" />
                    <span>Rename</span>
                  </Menu.Item>
                  <Menu.Item
                    value="pin"
                    onClick={() => onTogglePin?.(conversation.id, !conversation.pinned)}
                    className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 font-label text-[13px] text-on-surface hover:bg-surface-container-high cursor-pointer outline-none"
                  >
                    {conversation.pinned ? (
                      <>
                        <PinOff className="h-3.5 w-3.5 text-on-surface-variant" />
                        <span>Unpin chat</span>
                      </>
                    ) : (
                      <>
                        <Pin className="h-3.5 w-3.5 text-accent" />
                        <span>Pin chat</span>
                      </>
                    )}
                  </Menu.Item>
                  <Menu.Separator className="my-1 border-t border-outline-variant" />
                  <Menu.Item
                    value="delete"
                    onClick={() => onDelete?.(conversation)}
                    className="flex items-center gap-2.5 rounded-[6px] px-2.5 py-1.5 font-label text-[13px] text-[#E58C86] hover:bg-[#D97770]/15 cursor-pointer outline-none"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete chat</span>
                  </Menu.Item>
                </motion.div>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </div>
    </div>
  );
}
