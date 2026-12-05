import { Dialog, Portal } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';

/**
 * Confirmation modal before deleting a conversation thread.
 * Clarifies that uploaded study materials stay preserved in My Library.
 */
export default function ChatDeleteModal({
  conversation,
  isOpen,
  isDeleting = false,
  onClose,
  onConfirm,
}) {
  const { modalTransition } = useChatAnimation();

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(details) => {
        if (!details.open && !isDeleting) onClose?.();
      }}
      role="alertdialog"
    >
      <Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px]" />
        <Dialog.Positioner className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Content
            asChild
            className="w-full max-w-md rounded-[14px] border border-outline bg-surface-container-low p-6 shadow-2xl outline-none"
          >
            <motion.div
              initial={modalTransition.initial}
              animate={modalTransition.animate}
              exit={modalTransition.exit}
              transition={modalTransition.transition}
            >
              <Dialog.Header className="flex items-start justify-between gap-3 p-0">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#D97770]/35 bg-[#D97770]/12 text-[#E58C86]">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Dialog.Title className="font-headline text-[19px] font-medium text-on-surface">
                      Delete conversation?
                    </Dialog.Title>
                    {conversation && (
                      <p className="font-mono text-[12px] text-on-surface-variant line-clamp-1">
                        {conversation.title}
                      </p>
                    )}
                  </div>
                </div>
                <Dialog.CloseTrigger asChild>
                  <button
                    type="button"
                    disabled={isDeleting}
                    aria-label="Cancel deletion"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-on-surface-variant hover:bg-surface-container hover:text-on-surface disabled:opacity-50 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Dialog.CloseTrigger>
              </Dialog.Header>

              <Dialog.Body className="p-0 pt-4">
                <Dialog.Description className="font-body text-[14px] leading-relaxed text-on-surface-variant">
                  This removes the conversation thread from your chat history. Any uploaded files remain safely stored in My Library.
                </Dialog.Description>
              </Dialog.Body>

              <Dialog.Footer className="mt-6 flex items-center justify-end gap-2.5 p-0">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-outline bg-surface-container px-4 py-2 font-label text-[13.5px] font-medium text-on-surface hover:bg-surface-container-high disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onConfirm?.(conversation)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[8px] border border-[#D97770]/45 bg-[#D97770]/16 px-4 py-2 font-label text-[13.5px] font-medium text-[#E58C86] hover:bg-[#D97770]/25 disabled:opacity-60 cursor-pointer"
                >
                  {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  <span>{isDeleting ? 'Deleting…' : 'Delete chat'}</span>
                </button>
              </Dialog.Footer>
            </motion.div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
