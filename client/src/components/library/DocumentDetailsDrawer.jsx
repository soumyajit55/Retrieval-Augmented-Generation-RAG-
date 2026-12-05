import { Drawer, Portal } from '@chakra-ui/react';
import { Download, Loader2, Trash2, X } from 'lucide-react';
import {
  formatBytes,
  formatCompactTimestamp,
  formatUploadedDate,
  getFileExtensionLabel,
  getFileTypeLongName,
} from './fileTypeHelpers';
import { FileTypeIcon } from './FileTypeVisuals';

/**
 * Right-side detail and preview drawer rendered with Chakra UI Drawer.
 * Reuses stored metadata, lazy excerpt/image previews, Download, Delete, and Related conversations.
 */
export default function DocumentDetailsDrawer({
  document,
  isOpen,
  onClose,
  preview,
  isPreviewLoading = false,
  isDownloading = false,
  relatedConversations = [],
  onDownload,
  onRequestDelete,
  onContinueConversation,
}) {
  const fileLabel = document?.name || document?.title || 'Document';
  const extLabel = document ? getFileExtensionLabel(document) : '';
  const typeLongName = document ? getFileTypeLongName(document) : 'Document';
  const formattedSize = document ? formatBytes(document.size) : '';
  const uploadedShort = document ? formatUploadedDate(document.created_at) : '';

  return (
    <Drawer.Root
      open={isOpen}
      onOpenChange={(details) => {
        if (!details.open) onClose?.();
      }}
      placement="end"
    >
      <Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/55 backdrop-blur-[2px]" />
        <Drawer.Positioner className="fixed inset-0 z-50 flex justify-end">
          <Drawer.Content className="flex h-full w-full flex-col gap-6 overflow-y-auto border-l border-outline bg-surface-container-low p-6 shadow-2xl outline-none sm:w-[420px]">
            {document && (
              <>
                {/* Drawer Header */}
                <Drawer.Header className="flex items-start justify-between gap-3 border-b border-outline-variant p-0 pb-4">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-outline bg-surface-container">
                      <FileTypeIcon document={document} className="h-5 w-5" />
                    </div>
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <Drawer.Title className="break-words font-title text-[18px] leading-[1.3] font-medium text-on-surface">
                        {fileLabel}
                      </Drawer.Title>
                      <span className="font-mono text-[12px] text-on-surface-variant">
                        {extLabel} · {formattedSize} · Uploaded {uploadedShort}
                      </span>
                    </div>
                  </div>
                  <Drawer.CloseTrigger asChild>
                    <button
                      type="button"
                      aria-label="Close document details"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Drawer.CloseTrigger>
                </Drawer.Header>

                <Drawer.Body className="flex flex-1 flex-col gap-6 p-0">
                  {/* Lazy Preview Block */}
                  <div className="flex flex-col gap-2.5 rounded-[10px] border border-outline bg-surface p-4">
                    <span className="font-label text-[11px] font-medium uppercase tracking-[0.07em] text-on-surface-variant">
                      {preview?.label || 'Document preview'}
                    </span>

                    {isPreviewLoading ? (
                      <div className="flex items-center gap-2 py-4 font-body text-[13px] text-on-surface-variant">
                        <Loader2 className="h-4 w-4 animate-spin text-accent" />
                        <span>Loading preview…</span>
                      </div>
                    ) : preview?.kind === 'image' && preview?.imageUrl ? (
                      <div className="overflow-hidden rounded-[8px] border border-outline-variant bg-surface-container">
                        <img
                          src={preview.imageUrl}
                          alt={`Preview of ${fileLabel}`}
                          className="max-h-56 w-full object-contain"
                        />
                      </div>
                    ) : preview?.kind === 'text' && preview?.excerpt ? (
                      <div className="flex flex-col gap-2">
                        <p className="max-h-48 overflow-y-auto whitespace-pre-wrap font-body text-[13px] leading-[1.6] text-on-surface-variant">
                          {preview.excerpt}
                        </p>
                        {preview.truncated && (
                          <span className="font-mono text-[11px] text-on-surface-variant/80">
                            Showing opening excerpt — download to read the full file.
                          </span>
                        )}
                      </div>
                    ) : (
                      <p className="font-body text-[13px] leading-relaxed text-on-surface-variant">
                        {preview?.message || 'Preview is unavailable for this file type. You can still download the original file below.'}
                      </p>
                    )}
                  </div>

                  {/* Metadata 2x2 Grid */}
                  <dl className="grid grid-cols-2 gap-3 rounded-[10px] border border-outline-variant bg-surface-container p-4">
                    <div>
                      <dt className="font-label text-[11.5px] text-on-surface-variant">File type</dt>
                      <dd className="pt-0.5 font-mono text-[12px] text-on-surface">{typeLongName}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-[11.5px] text-on-surface-variant">File size</dt>
                      <dd className="pt-0.5 font-mono text-[12px] tabular-nums text-on-surface">
                        {formattedSize}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-label text-[11.5px] text-on-surface-variant">Uploaded</dt>
                      <dd className="pt-0.5 font-body text-[13px] text-on-surface">{uploadedShort}</dd>
                    </div>
                    <div>
                      <dt className="font-label text-[11.5px] text-on-surface-variant">Conversations</dt>
                      <dd className="pt-0.5 font-mono text-[12px] tabular-nums text-accent">
                        {relatedConversations.length} saved
                      </dd>
                    </div>
                  </dl>

                  {/* Actions */}
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      disabled={isDownloading}
                      onClick={() => onDownload(document)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-[8px] border border-outline bg-surface-container px-4 py-2 font-label text-[13.5px] font-medium text-on-surface transition-colors duration-150 hover:bg-surface-container-high disabled:opacity-60 cursor-pointer"
                    >
                      {isDownloading ? (
                        <Loader2 className="h-4 w-4 animate-spin text-accent" />
                      ) : (
                        <Download className="h-4 w-4 text-on-surface-variant" />
                      )}
                      <span>{isDownloading ? 'Preparing download…' : 'Download file'}</span>
                    </button>

                    <button
                      type="button"
                      aria-label={`Delete ${fileLabel}`}
                      onClick={() => onRequestDelete(document)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[8px] border border-[#D97770]/35 bg-[#D97770]/12 px-3.5 py-2 font-label text-[13.5px] font-medium text-[#E58C86] transition-colors duration-150 hover:bg-[#D97770]/22 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>Delete</span>
                    </button>
                  </div>

                  {/* Related Conversations */}
                  <div className="flex flex-col gap-3 border-t border-outline-variant pt-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-title text-[15.5px] font-medium text-on-surface">
                        Related conversations
                      </h3>
                      <span className="font-mono text-[12px] text-on-surface-variant">
                        {relatedConversations.length} total
                      </span>
                    </div>

                    {relatedConversations.length === 0 ? (
                      <p className="rounded-[8px] border border-outline-variant bg-surface-container px-3.5 py-3 font-body text-[13px] text-on-surface-variant">
                        No conversations linked to this document yet.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-2.5">
                        {relatedConversations.map((conversation) => (
                          <button
                            key={conversation.id}
                            type="button"
                            onClick={() => onContinueConversation(conversation)}
                            className="flex w-full flex-col gap-1.5 rounded-[8px] border border-outline bg-surface-container p-3.5 text-left transition-colors duration-150 hover:bg-surface-container-high cursor-pointer"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="line-clamp-1 font-title text-[14.5px] font-medium text-on-surface">
                                {conversation.title}
                              </span>
                              <span className="shrink-0 font-mono text-[11.5px] text-on-surface-variant">
                                {formatCompactTimestamp(conversation.updatedAt || conversation.createdAt)}
                              </span>
                            </div>
                            <p className="line-clamp-2 font-body text-[13px] text-on-surface-variant">
                              “{conversation.lastQuestion || conversation.firstQuestion}”
                            </p>
                            <span className="pt-0.5 font-label text-[12px] font-medium text-accent">
                              Continue chat →
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </Drawer.Body>
              </>
            )}
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
