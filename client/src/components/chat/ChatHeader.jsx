import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { formatCompactTimestamp } from '../library/fileTypeHelpers';

/**
 * Compact header inside an active conversation showing mobile drawer button,
 * optional "← My Library" breadcrumb when restored from Library, title, and source count/toggle.
 */
export default function ChatHeader({
  conversation,
  restoredFromLibrary = false,
  sourceCount = 0,
  onOpenMobileSidebar,
  onViewSources,
}) {
  const title = conversation?.title || 'Active conversation';
  const lastActive = conversation?.updatedAt || conversation?.createdAt;

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant bg-surface/95 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open chat history"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[8px] border border-outline bg-surface-container-low text-on-surface hover:bg-surface-container md:hidden cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>

        {restoredFromLibrary && (
          <>
            <Link
              to="/library"
              className="hidden sm:inline-flex items-center font-label text-[12.5px] font-medium text-on-surface-variant hover:text-on-surface shrink-0"
            >
              ← My Library
            </Link>
            <span className="hidden sm:inline text-outline" aria-hidden="true">|</span>
          </>
        )}

        <h1 className="truncate font-title text-[15.5px] font-medium text-on-surface">
          {title}
        </h1>

        {sourceCount > 0 && (
          <button
            type="button"
            onClick={onViewSources}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-outline bg-surface-container-low px-2.5 py-0.5 font-mono text-[11.5px] text-accent transition-colors duration-120 hover:bg-surface-container cursor-pointer"
          >
            {restoredFromLibrary && conversation?.fileNames?.[0]
              ? `Restored · ${conversation.fileNames[0]}${sourceCount > 1 ? ` +${sourceCount - 1}` : ''}`
              : `${sourceCount} ${sourceCount === 1 ? 'source' : 'sources'}`}
          </button>
        )}
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {restoredFromLibrary && lastActive && (
          <span className="hidden lg:inline font-mono text-[11.5px] text-on-surface-variant">
            Last active {formatCompactTimestamp(lastActive)}
          </span>
        )}
        {sourceCount > 0 && (
          <button
            type="button"
            onClick={onViewSources}
            className="hidden sm:inline-flex min-h-[34px] items-center gap-1.5 rounded-[8px] border border-outline bg-surface-container-low px-3 py-1 font-label text-[12.5px] font-medium text-on-surface transition-colors duration-120 hover:bg-surface-container cursor-pointer"
          >
            View sources
          </button>
        )}
      </div>
    </header>
  );
}
