import { Menu, Portal } from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, Eye, MessageSquare, MoreVertical, Trash2 } from 'lucide-react';

/**
 * Shared contextual actions menu used across DocumentRow and DocumentCard.
 */
export default function DocumentActionsMenu({
  document,
  hasConversation = false,
  onSelectDocument,
  onContinueLatestChat,
  onDownloadDocument,
  onRequestDelete,
  buttonClassName = 'inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-on-surface-variant transition-colors duration-150 hover:bg-surface-container-high hover:text-on-surface cursor-pointer',
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <Menu.Root positioning={{ placement: 'bottom-end', gutter: 6 }}>
      <Menu.Trigger asChild>
        <button
          type="button"
          aria-label={`Actions for ${document.name || document.title || 'document'}`}
          onClick={(event) => event.stopPropagation()}
          className={buttonClassName}
        >
          <MoreVertical className="h-4 w-4" aria-hidden="true" />
        </button>
      </Menu.Trigger>
      <Portal>
        <Menu.Positioner className="z-50">
          <Menu.Content
            asChild
            className="min-w-[184px] rounded-[10px] border border-outline bg-surface-container p-1.5 shadow-2xl outline-none"
          >
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.14, ease: [0.22, 1, 0.36, 1] }}
              onClick={(event) => event.stopPropagation()}
            >
              <Menu.Item
                value="details"
                onClick={() => onSelectDocument(document)}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 font-label text-[13px] text-on-surface outline-none transition-colors hover:bg-surface-container-high cursor-pointer"
              >
                <Eye className="h-3.5 w-3.5 text-on-surface-variant" />
                <span>View details</span>
              </Menu.Item>

              {hasConversation && (
                <Menu.Item
                  value="chat"
                  onClick={() => onContinueLatestChat?.(document)}
                  className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 font-label text-[13px] text-accent outline-none transition-colors hover:bg-surface-container-high cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5" />
                  <span>Continue chat</span>
                </Menu.Item>
              )}

              <Menu.Item
                value="download"
                onClick={() => onDownloadDocument(document)}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 font-label text-[13px] text-on-surface outline-none transition-colors hover:bg-surface-container-high cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-on-surface-variant" />
                <span>Download file</span>
              </Menu.Item>

              <Menu.Separator className="my-1 border-t border-outline-variant" />

              <Menu.Item
                value="delete"
                onClick={() => onRequestDelete(document)}
                className="flex w-full items-center gap-2.5 rounded-[6px] px-3 py-2 font-label text-[13px] text-[#E58C86] outline-none transition-colors hover:bg-[#D97770]/15 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete file</span>
              </Menu.Item>
            </motion.div>
          </Menu.Content>
        </Menu.Positioner>
      </Portal>
    </Menu.Root>
  );
}
