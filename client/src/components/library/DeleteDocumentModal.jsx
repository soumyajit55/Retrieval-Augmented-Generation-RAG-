import { Dialog, Portal } from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Loader2, Trash2, X } from 'lucide-react';
import { formatBytes, getFileExtensionLabel } from './fileTypeHelpers';

/**
 * Accessible confirmation modal before deleting a document.
 * Clarifies that saved conversations associated with the file remain preserved.
 */
export default function DeleteDocumentModal({
  document,
  isOpen,
  isDeleting = false,
  onClose,
  onConfirm,
}) {
  const prefersReducedMotion = useReducedMotion();
  const fileLabel = document?.name || document?.title || 'this document';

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
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.98, y: 4 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.16, ease: [0.22, 1, 0.36, 1] }}
            >
              <Dialog.Header className="flex items-start justify-between gap-3 p-0">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#D97770]/35 bg-[#D97770]/12 text-[#E58C86]">
                    <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <Dialog.Title className="font-headline text-[20px] font-medium text-on-surface">
                      Delete document?
                    </Dialog.Title>
                    {document && (
                      <p className="font-mono text-[12px] text-on-surface-variant break-all">
                        {fileLabel} · {getFileExtensionLabel(document)} · {formatBytes(document.size)}
                      </p>
                    )}
                  </div>
                </div>
                <Dialog.CloseTrigger asChild>
                  <button
                    type="button"
                    disabled={isDeleting}
                    aria-label="Cancel deletion"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-on-surface-variant hover:bg-surface-container hover:text-on-surface disabled:opacity-50 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Dialog.CloseTrigger>
              </Dialog.Header>

              <Dialog.Body className="p-0 pt-4">
                <Dialog.Description className="font-body text-[14px] leading-relaxed text-on-surface-variant">
                  This removes the uploaded document from your library. Existing saved conversations will remain.
                </Dialog.Description>
              </Dialog.Body>

              <Dialog.Footer className="mt-6 flex items-center justify-end gap-2.5 p-0">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-outline bg-surface-container px-4 py-2 font-label text-[13.5px] font-medium text-on-surface transition-colors duration-150 hover:bg-surface-container-high disabled:opacity-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => onConfirm?.(document)}
                  className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[8px] border border-[#D97770]/45 bg-[#D97770]/16 px-4 py-2 font-label text-[13.5px] font-medium text-[#E58C86] transition-colors duration-150 hover:bg-[#D97770]/25 disabled:opacity-60 cursor-pointer"
                >
                  {isDeleting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                  <span>{isDeleting ? 'Deleting…' : 'Delete document'}</span>
                </button>
              </Dialog.Footer>
            </motion.div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
