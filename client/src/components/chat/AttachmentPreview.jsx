import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Loader2, RefreshCw, X } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import { formatBytes } from '../library/fileTypeHelpers';
import { FileTypeIcon } from '../library/FileTypeVisuals';

/**
 * Attachment chips row rendered inside ChatComposer for ready, uploading, processing, and error states.
 */
export default function AttachmentPreview({
  attachments = [],
  onRemove,
  onRetryUpload,
}) {
  const { chipTransition } = useChatAnimation();

  if (attachments.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <AnimatePresence initial={false}>
        {attachments.map((item) => {
          const isError = item.status === 'error';
          const isReady = item.status === 'ready';
          const isBusy = item.status === 'uploading' || item.status === 'processing';
          const formattedSize = formatBytes(item.size);

          let statusLabel;
          if (isError) {
            statusLabel = `${item.size ? `${formattedSize} · ` : ''}${item.error}`;
          } else if (item.status === 'uploading') {
            statusLabel = `Uploading ${item.progress || 0}%…`;
          } else if (item.status === 'processing') {
            statusLabel = 'Processing…';
          } else {
            statusLabel = `${item.size ? `${formattedSize} · ` : ''}${item.fromLibrary ? 'Library' : 'Ready'}`;
          }

          return (
            <motion.div
              key={item.localId}
              layout
              initial={chipTransition.initial}
              animate={chipTransition.animate}
              exit={chipTransition.exit}
              transition={chipTransition.transition}
              className={`inline-flex max-w-full items-center gap-2.5 rounded-[8px] border px-3 py-2 ${
                isError
                  ? 'border-[#D97770]/45 bg-[#D97770]/12'
                  : 'border-outline bg-surface-container-low'
              }`}
            >
              {isError ? (
                <AlertCircle className="h-4 w-4 shrink-0 text-[#F2B8B5]" aria-hidden="true" />
              ) : isBusy ? (
                <Loader2 className="h-4 w-4 shrink-0 animate-spin text-accent" aria-hidden="true" />
              ) : (
                <FileTypeIcon document={item} className="h-4 w-4 shrink-0" />
              )}

              <div className="flex min-w-0 flex-col">
                <span className="truncate max-w-[190px] font-label text-[12px] font-medium text-on-surface">
                  {item.name}
                </span>
                <span
                  className={`font-mono text-[11px] ${
                    isError
                      ? 'text-[#F2B8B5]'
                      : isReady
                        ? 'text-accent'
                        : 'text-on-surface-variant'
                  }`}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                {isError && item.file && onRetryUpload && (
                  <button
                    type="button"
                    onClick={() => onRetryUpload(item.localId)}
                    aria-label={`Retry ${item.name}`}
                    title="Retry upload"
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[#F2B8B5] hover:bg-surface-container-high cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onRemove?.(item.localId)}
                  aria-label={`Remove ${item.name}`}
                  className="inline-flex h-6 w-6 items-center justify-center rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
