import {
  formatBytes,
  formatUploadedDate,
  getFileExtensionLabel,
} from './fileTypeHelpers';
import { FileTypeIcon, SearchHighlight } from './FileTypeVisuals';
import DocumentActionsMenu from './DocumentActionsMenu';

/**
 * Single table row for desktop DocumentTable.
 */
export default function DocumentRow({
  document,
  conversationCount = 0,
  isSelected = false,
  searchQuery = '',
  onSelectDocument,
  onContinueLatestChat,
  onDownloadDocument,
  onRequestDelete,
}) {
  const fileLabel = document.name || document.title || 'Untitled file';
  const extLabel = getFileExtensionLabel(document);
  const formattedSize = formatBytes(document.size);
  const uploadedLabel = formatUploadedDate(document.created_at);
  const chatLabel = `${conversationCount} ${conversationCount === 1 ? 'chat' : 'chats'}`;

  return (
    <tr
      onClick={() => onSelectDocument(document)}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onSelectDocument(document);
        }
      }}
      className={`cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
        isSelected ? 'bg-accent-container/40' : 'hover:bg-surface-container'
      }`}
    >
      <td className="py-3.5 px-4">
        <div className="inline-flex min-w-0 items-center gap-3">
          <FileTypeIcon document={document} />
          <span
            className={`truncate max-w-[320px] xl:max-w-[440px] font-title text-[15px] font-medium transition-colors duration-150 ${
              isSelected ? 'text-accent' : 'text-on-surface'
            }`}
          >
            <SearchHighlight text={fileLabel} query={searchQuery} />
          </span>
        </div>
      </td>
      <td className="py-3.5 px-4 font-mono text-[12px] text-on-surface-variant">{extLabel}</td>
      <td className="py-3.5 px-4 font-mono text-[12px] tabular-nums text-on-surface-variant">
        {formattedSize}
      </td>
      <td className="py-3.5 px-4 font-body text-[13px] text-on-surface-variant whitespace-nowrap">
        {uploadedLabel}
      </td>
      <td
        className={`py-3.5 px-4 font-mono text-[12px] tabular-nums whitespace-nowrap ${
          conversationCount > 0 ? 'text-accent' : 'text-on-surface-variant'
        }`}
      >
        {chatLabel}
      </td>
      <td className="py-3.5 px-4 text-right" onClick={(event) => event.stopPropagation()}>
        <DocumentActionsMenu
          document={document}
          hasConversation={conversationCount > 0}
          onSelectDocument={onSelectDocument}
          onContinueLatestChat={onContinueLatestChat}
          onDownloadDocument={onDownloadDocument}
          onRequestDelete={onRequestDelete}
        />
      </td>
    </tr>
  );
}
