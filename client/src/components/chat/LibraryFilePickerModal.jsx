import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, Portal } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import { formatBytes, formatUploadedDate } from '../library/fileTypeHelpers';
import { FileTypeIcon } from '../library/FileTypeVisuals';

/**
 * Modal allowing users to attach existing documents from My Library without re-uploading.
 */
export default function LibraryFilePickerModal({
  isOpen,
  onClose,
  documents = [],
  alreadyAttachedIds = [],
  onAttachSelected,
}) {
  const { modalTransition } = useChatAnimation();
  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);

  const filteredDocs = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return documents;
    return documents.filter((doc) => (doc.name || '').toLowerCase().includes(q));
  }, [documents, query]);

  const attachedSet = useMemo(() => new Set(alreadyAttachedIds), [alreadyAttachedIds]);
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  const toggleSelect = (docId) => {
    setSelectedIds((current) =>
      current.includes(docId) ? current.filter((id) => id !== docId) : [...current, docId]);
  };

  const handleClose = () => {
    setQuery('');
    setSelectedIds([]);
    onClose?.();
  };

  const handleConfirm = () => {
    const picked = documents.filter((doc) => selectedSet.has(doc.id));
    onAttachSelected?.(picked);
    handleClose();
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
        <Dialog.Positioner className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <Dialog.Content
            asChild
            className="flex max-h-[82vh] w-full max-w-xl flex-col overflow-hidden rounded-[14px] border border-outline bg-surface-container-low shadow-2xl outline-none"
          >
            <motion.div
              initial={modalTransition.initial}
              animate={modalTransition.animate}
              exit={modalTransition.exit}
              transition={modalTransition.transition}
            >
              <Dialog.Header className="flex items-center justify-between border-b border-outline-variant p-5 pb-4">
                <div>
                  <Dialog.Title className="font-headline text-[19px] font-medium text-on-surface">
                    Choose from My Library
                  </Dialog.Title>
                  <p className="mt-0.5 font-body text-[13px] text-on-surface-variant">
                    Attach stored study documents directly without re-uploading.
                  </p>
                </div>
                <Dialog.CloseTrigger asChild>
                  <button
                    type="button"
                    aria-label="Close picker"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </Dialog.CloseTrigger>
              </Dialog.Header>

              <div className="border-b border-outline-variant px-5 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-on-surface-variant" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Filter library files..."
                    aria-label="Filter library files"
                    className="min-h-[38px] w-full rounded-[8px] border border-outline bg-surface-container py-1.5 pl-9 pr-3 font-body text-[13.5px] text-on-surface placeholder:text-on-surface-variant focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <Dialog.Body className="flex-1 overflow-y-auto p-3">
                {documents.length === 0 ? (
                  <div className="py-10 text-center flex flex-col items-center gap-2">
                    <p className="font-body text-[14px] text-on-surface-variant">
                      No uploaded documents in My Library yet.
                    </p>
                    <Link to="/library" onClick={handleClose} className="font-label text-[13px] text-accent hover:underline">
                      Open My Library →
                    </Link>
                  </div>
                ) : filteredDocs.length === 0 ? (
                  <p className="py-10 text-center font-body text-[14px] text-on-surface-variant">
                    No library files match “{query.trim()}”.
                  </p>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {filteredDocs.map((doc) => {
                      const alreadyAttached = attachedSet.has(doc.id);
                      const isSelected = selectedSet.has(doc.id);

                      return (
                        <button
                          key={doc.id}
                          type="button"
                          disabled={alreadyAttached}
                          onClick={() => toggleSelect(doc.id)}
                          className={`flex w-full items-center justify-between gap-3 rounded-[10px] border p-3 text-left transition-colors duration-120 ${
                            alreadyAttached
                              ? 'border-outline-variant bg-surface-container/50 opacity-55 cursor-not-allowed'
                              : isSelected
                                ? 'border-accent bg-accent-container/45 cursor-pointer'
                                : 'border-outline-variant bg-surface-container hover:bg-surface-container-high cursor-pointer'
                          }`}
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <FileTypeIcon document={doc} className="h-4 w-4 shrink-0" />
                            <div className="min-w-0">
                              <p className="truncate font-title text-[14.5px] font-medium text-on-surface">
                                {doc.name || doc.title}
                              </p>
                              <span className="font-mono text-[11.5px] text-on-surface-variant">
                                {formatBytes(doc.size)} · Uploaded {formatUploadedDate(doc.created_at)}
                              </span>
                            </div>
                          </div>

                          <span
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border ${
                              alreadyAttached || isSelected
                                ? 'border-accent bg-accent text-on-accent'
                                : 'border-outline bg-surface-container-low'
                            }`}
                          >
                            {(alreadyAttached || isSelected) && <Check className="h-3.5 w-3.5" />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </Dialog.Body>

              <Dialog.Footer className="flex items-center justify-between border-t border-outline-variant bg-surface-container p-4 px-5">
                <span className="font-mono text-[12px] text-on-surface-variant">
                  {selectedIds.length} selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[38px] rounded-[8px] border border-outline bg-surface-container-low px-4 py-1.5 font-label text-[13px] font-medium text-on-surface hover:bg-surface-container-high cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={selectedIds.length === 0}
                    onClick={handleConfirm}
                    className="min-h-[38px] rounded-[8px] bg-primary px-4 py-1.5 font-label text-[13px] font-medium text-on-primary transition-colors hover:bg-on-accent-container disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Attach selected
                  </button>
                </div>
              </Dialog.Footer>
            </motion.div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
