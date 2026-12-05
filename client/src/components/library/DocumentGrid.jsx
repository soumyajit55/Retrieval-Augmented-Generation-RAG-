import DocumentCard from './DocumentCard';
import { getDocumentConversationCount } from './fileTypeHelpers';

/**
 * Responsive 3-column grid layout for uploaded documents with pagination footer.
 */
export default function DocumentGrid({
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
    <section aria-labelledby="library-grid-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 id="library-grid-heading" className="font-title text-[16px] font-medium text-on-surface">
          {heading}
        </h2>
        <span className="font-mono text-[12px] tabular-nums text-on-surface-variant">
          Showing {documents.length} of {totalCount}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {documents.map((document, index) => (
          <DocumentCard
            key={document.id}
            document={document}
            conversationCount={getDocumentConversationCount(document.id, conversations)}
            isSelected={selectedDocumentId === document.id}
            searchQuery={searchQuery}
            index={index}
            onSelectDocument={onSelectDocument}
            onContinueLatestChat={onContinueLatestChat}
            onDownloadDocument={onDownloadDocument}
            onRequestDelete={onRequestDelete}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-outline-variant bg-surface-container-low px-4 py-3">
        <span className="font-body text-[13px] text-on-surface-variant">
          Showing {documents.length} of {totalCount} uploaded materials
        </span>
        {hasMore && (
          <button
            type="button"
            onClick={onLoadMore}
            className="inline-flex min-h-[36px] items-center justify-center rounded-[8px] border border-outline bg-surface-container px-3.5 py-1.5 font-label text-[12px] font-medium text-on-surface transition-colors duration-150 hover:bg-surface-container-high cursor-pointer"
          >
            Load more files
          </button>
        )}
      </div>
    </section>
  );
}
