import DocumentRow from './DocumentRow';
import DocumentActionsMenu from './DocumentActionsMenu';
import {
  formatBytes,
  formatUploadedDate,
  getDocumentConversationCount,
  getFileExtensionLabel,
} from './fileTypeHelpers';
import { FileTypeIcon, SearchHighlight } from './FileTypeVisuals';

/**
 * Primary uploaded-documents list view (desktop table + responsive stacked mobile list)
 * with pagination footer.
 */
export default function DocumentTable({
  documents = [],
  totalCount = 0,
  conversations = [],
  selectedDocumentId = null,
  searchQuery = '',
  heading = 'All files',
  hasMore = false,
  onLoadMore,
  onSelectDocument,
  onContinueLatestChat,
  onDownloadDocument,
  onRequestDelete,
}) {
  return (
    <section aria-labelledby="library-files-heading" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="library-files-heading" className="font-title text-[16px] font-medium text-on-surface">
          {heading}
        </h2>
        <span className="font-mono text-[12px] tabular-nums text-on-surface-variant">
          Showing {documents.length} of {totalCount}
        </span>
      </div>

      <div className="overflow-hidden rounded-[12px] border border-outline bg-surface-container-low">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-outline bg-surface-container text-on-surface-variant">
                <th scope="col" className="py-3 px-4 font-label text-[11px] font-medium uppercase tracking-[0.07em]">
                  File name
                </th>
                <th scope="col" className="py-3 px-4 font-label text-[11px] font-medium uppercase tracking-[0.07em]">
                  Type
                </th>
                <th scope="col" className="py-3 px-4 font-label text-[11px] font-medium uppercase tracking-[0.07em]">
                  File size
                </th>
                <th scope="col" className="py-3 px-4 font-label text-[11px] font-medium uppercase tracking-[0.07em]">
                  Uploaded
                </th>
                <th scope="col" className="py-3 px-4 font-label text-[11px] font-medium uppercase tracking-[0.07em]">
                  Conversations
                </th>
                <th scope="col" className="py-3 px-4 text-right font-label text-[11px] font-medium uppercase tracking-[0.07em]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {documents.map((document) => (
                <DocumentRow
                  key={document.id}
                  document={document}
                  conversationCount={getDocumentConversationCount(document.id, conversations)}
                  isSelected={selectedDocumentId === document.id}
                  searchQuery={searchQuery}
                  onSelectDocument={onSelectDocument}
                  onContinueLatestChat={onContinueLatestChat}
                  onDownloadDocument={onDownloadDocument}
                  onRequestDelete={onRequestDelete}
                />
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked List */}
        <div className="divide-y divide-outline-variant md:hidden">
          {documents.map((document) => {
            const convCount = getDocumentConversationCount(document.id, conversations);
            const fileLabel = document.name || document.title || 'Untitled file';
            const isSelected = selectedDocumentId === document.id;
            return (
              <div
                key={document.id}
                role="button"
                tabIndex={0}
                onClick={() => onSelectDocument(document)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelectDocument(document);
                  }
                }}
                className={`flex items-center justify-between gap-3 p-4 transition-colors duration-150 cursor-pointer ${
                  isSelected ? 'bg-accent-container/40' : 'hover:bg-surface-container'
                }`}
              >
                <div className="flex min-w-0 items-start gap-3">
                  <FileTypeIcon document={document} className="mt-1 h-4 w-4 shrink-0" />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate font-title text-[15px] font-medium text-on-surface">
                      <SearchHighlight text={fileLabel} query={searchQuery} />
                    </span>
                    <span className="font-mono text-[11.5px] text-on-surface-variant">
                      {getFileExtensionLabel(document)} · {formatBytes(document.size)} ·{' '}
                      {formatUploadedDate(document.created_at)} · {convCount}{' '}
                      {convCount === 1 ? 'chat' : 'chats'}
                    </span>
                  </div>
                </div>
                <div className="shrink-0" onClick={(event) => event.stopPropagation()}>
                  <DocumentActionsMenu
                    document={document}
                    hasConversation={convCount > 0}
                    onSelectDocument={onSelectDocument}
                    onContinueLatestChat={onContinueLatestChat}
                    onDownloadDocument={onDownloadDocument}
                    onRequestDelete={onRequestDelete}
                    buttonClassName="inline-flex h-9 w-9 items-center justify-center rounded-[6px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-outline-variant bg-surface-container px-4 py-3">
          <span className="font-body text-[13px] text-on-surface-variant">
            Showing {documents.length} of {totalCount} uploaded materials
          </span>
          {hasMore && (
            <button
              type="button"
              onClick={onLoadMore}
              className="inline-flex min-h-[36px] items-center justify-center rounded-[8px] border border-outline bg-surface-container-low px-3.5 py-1.5 font-label text-[12px] font-medium text-on-surface transition-colors duration-150 hover:bg-surface-container-high cursor-pointer"
            >
              Load more files
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
