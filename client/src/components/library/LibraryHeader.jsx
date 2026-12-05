import { PanelLeftOpen } from 'lucide-react';

/**
 * Editorial workspace header displaying library counts and sidebar reopen triggers.
 */
export default function LibraryHeader({
  fileCount,
  conversationCount,
  section,
  isSidebarCollapsed,
  onExpandDesktopSidebar,
  onOpenMobileSidebar,
}) {
  const isConversationsView = section === 'conversations';
  const headingText = isConversationsView ? 'Conversations' : 'My Library';
  const subtitleText = isConversationsView
    ? 'Every saved Q&A session across your uploaded study materials.'
    : 'Your documents and conversations, all in one place.';

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {isSidebarCollapsed && (
            <button
              type="button"
              onClick={onExpandDesktopSidebar}
              aria-label="Open workspace sidebar"
              title="Open workspace sidebar"
              className="hidden lg:inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-outline bg-surface-container-low text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Open library navigation"
            className="inline-flex lg:hidden items-center gap-2 min-h-[36px] rounded-[8px] border border-outline bg-surface-container-low px-3 py-1.5 font-label text-[13px] font-medium text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface cursor-pointer"
          >
            <PanelLeftOpen className="h-4 w-4 text-accent" />
            <span>Workspace</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <h1 className="font-headline text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.15] tracking-[-0.02em] font-medium text-on-surface">
          {headingText}
        </h1>
        <p className="font-body text-[14px] sm:text-[15px] text-on-surface-variant">
          {subtitleText}
        </p>
        <p className="pt-1 font-mono text-[12px] tabular-nums text-on-surface-variant">
          {fileCount} {fileCount === 1 ? 'file' : 'files'} · {conversationCount}{' '}
          {conversationCount === 1 ? 'conversation' : 'conversations'}
        </p>
      </div>
    </div>
  );
}
