import { motion, useReducedMotion } from 'framer-motion';
import DocumentActionsMenu from './DocumentActionsMenu';
import {
  formatBytes,
  formatUploadedDate,
  getFileAccentColor,
  getFileCategory,
  getFileExtensionLabel,
} from './fileTypeHelpers';
import { SearchHighlight } from './FileTypeVisuals';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

function DocumentThumbnail({ category }) {
  const accentColor = getFileAccentColor(category);

  if (category === 'img') {
    return (
      <svg className="h-20 w-28" viewBox="0 0 112 80" fill="none" aria-hidden="true">
        <rect
          x="8"
          y="8"
          width="96"
          height="64"
          rx="4"
          fill="var(--sb-surface-container)"
          stroke="var(--sb-outline)"
          strokeWidth="1.2"
        />
        <circle cx="34" cy="40" r="10" stroke="var(--sb-accent)" strokeWidth="1.4" />
        <circle cx="76" cy="40" r="10" stroke="var(--sb-accent)" strokeWidth="1.4" />
        <circle cx="76" cy="40" r="6" stroke="var(--sb-accent)" strokeOpacity="0.6" strokeWidth="1.1" />
        <path d="M44 40 H66" stroke="var(--sb-on-surface)" strokeOpacity="0.6" strokeWidth="1.3" />
      </svg>
    );
  }

  return (
    <svg className="h-20 w-24" viewBox="0 0 96 80" fill="none" aria-hidden="true">
      <rect
        x="20"
        y="6"
        width="56"
        height="68"
        rx="4"
        fill="var(--sb-surface-container)"
        stroke="var(--sb-outline)"
        strokeWidth="1.2"
      />
      <line x1="30" y1="22" x2="64" y2="22" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
      <line
        x1="30"
        y1="34"
        x2="66"
        y2="34"
        stroke="var(--sb-on-surface-variant)"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="30"
        y1="44"
        x2={category === 'docx' ? '54' : '60'}
        y2="44"
        stroke="var(--sb-on-surface-variant)"
        strokeOpacity="0.5"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <line
        x1="30"
        y1="54"
        x2="48"
        y2="54"
        stroke="var(--sb-on-surface-variant)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/**
 * Grid card view item matching the Stitch Document Grid screen.
 */
export default function DocumentCard({
  document,
  conversationCount = 0,
  isSelected = false,
  searchQuery = '',
  index = 0,
  onSelectDocument,
  onContinueLatestChat,
  onDownloadDocument,
  onRequestDelete,
}) {
  const prefersReducedMotion = useReducedMotion();
  const category = getFileCategory(document);
  const fileLabel = document.name || document.title || 'Untitled file';
  const extLabel = getFileExtensionLabel(document);
  const formattedSize = formatBytes(document.size);
  const uploadedLabel = formatUploadedDate(document.created_at);

  return (
    <motion.article
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: prefersReducedMotion ? 0.01 : 0.22,
        delay: prefersReducedMotion ? 0 : Math.min(index * 0.04, 0.2),
        ease: EDITORIAL_EASE,
      }}
      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
      onClick={() => onSelectDocument(document)}
      className={`group flex flex-col justify-between overflow-hidden rounded-[12px] border transition-colors duration-150 cursor-pointer ${
        isSelected
          ? 'border-accent bg-accent-container/30'
          : 'border-outline bg-surface-container-low hover:bg-surface-container'
      }`}
    >
      {/* Thumbnail Visual Band */}
      <div className="flex h-32 items-center justify-center border-b border-outline-variant bg-surface p-4">
        <DocumentThumbnail category={category} />
      </div>

      {/* Card Metadata & Footer */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex flex-col gap-2.5">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 font-title text-[15.5px] leading-[1.35] font-medium text-on-surface group-hover:text-accent transition-colors duration-150">
              <SearchHighlight text={fileLabel} query={searchQuery} />
            </h3>
            <div className="shrink-0" onClick={(event) => event.stopPropagation()}>
              <DocumentActionsMenu
                document={document}
                hasConversation={conversationCount > 0}
                onSelectDocument={onSelectDocument}
                onContinueLatestChat={onContinueLatestChat}
                onDownloadDocument={onDownloadDocument}
                onRequestDelete={onRequestDelete}
                buttonClassName="inline-flex h-7 w-7 items-center justify-center rounded-[6px] text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface cursor-pointer"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 font-mono text-[12px] text-on-surface-variant">
            <span>
              {extLabel} · {formattedSize}
            </span>
            <span>{uploadedLabel}</span>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-outline-variant pt-2.5">
          <span
            className={`font-mono text-[12px] tabular-nums ${
              conversationCount > 0 ? 'text-accent' : 'text-on-surface-variant'
            }`}
          >
            {conversationCount} {conversationCount === 1 ? 'conversation' : 'conversations'}
          </span>
          <span className="font-label text-[12px] font-medium text-on-surface-variant group-hover:text-on-surface transition-colors">
            Details →
          </span>
        </div>
      </div>
    </motion.article>
  );
}
