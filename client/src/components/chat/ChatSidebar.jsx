import { Link } from 'react-router-dom';
import { Drawer, Portal } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import {
  Library,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  SquarePen,
  X,
} from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import ChatHistoryItem from './ChatHistoryItem';

function ExpandedSidebarBody({
  groupedConversations,
  activeConversationId,
  isLoading,
  onSelectConversation,
  onNewChat,
  onOpenSearch,
  onCollapse,
  onRenameConversation,
  onTogglePinConversation,
  onDeleteConversation,
  user,
  isMobile = false,
}) {
  const userInitial = (user?.name || user?.email || 'U').trim().charAt(0).toUpperCase();

  return (
    <div className="flex h-full flex-col justify-between gap-4">
      <div className="flex min-h-0 flex-1 flex-col gap-4">
        {/* Top Controls Row */}
        <div className="flex items-center justify-between px-1">
          {isMobile ? (
            <span className="font-title text-[15px] font-semibold text-on-surface">
              Second Brain
            </span>
          ) : (
            <button
              type="button"
              onClick={onCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                onOpenSearch?.();
                if (isMobile) onCollapse?.();
              }}
              aria-label="Search chats"
              title="Search chats (⌘K)"
              className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            {isMobile && (
              <button
                type="button"
                onClick={onCollapse}
                aria-label="Close drawer"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] border border-outline text-on-surface-variant hover:text-on-surface cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Primary Shortcuts */}
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => {
              onNewChat?.();
              if (isMobile) onCollapse?.();
            }}
            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-[8px] border border-outline bg-surface-container px-3 py-2 font-label text-[13.5px] font-medium text-on-surface transition-colors duration-120 hover:bg-surface-container-high cursor-pointer"
          >
            <SquarePen className="h-4 w-4 shrink-0 text-accent" />
            <span>New chat</span>
          </button>

          <Link
            to="/library"
            onClick={() => {
              if (isMobile) onCollapse?.();
            }}
            className="flex min-h-[40px] w-full items-center gap-2.5 rounded-[8px] px-3 py-2 font-label text-[13.5px] font-medium text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface"
          >
            <Library className="h-4 w-4 shrink-0" />
            <span>My Library</span>
          </Link>
        </div>

        {/* Date-Grouped Conversation History */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-0.5 flex flex-col gap-4">
          {isLoading ? (
            <div className="flex flex-col gap-2 px-1 pt-2 animate-pulse">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="h-8 rounded-[8px] bg-surface-container" />
              ))}
            </div>
          ) : groupedConversations.length === 0 ? (
            <p className="px-2.5 py-2 font-body text-[13px] text-on-surface-variant/80">
              No saved chats yet. Ask a question to start your history.
            </p>
          ) : (
            groupedConversations.map((group) => (
              <div key={group.label} className="flex flex-col gap-0.5">
                <span className="px-2.5 pb-1 font-label text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
                  {group.label}
                </span>
                {group.items.map((conv) => (
                  <ChatHistoryItem
                    key={conv.id}
                    conversation={conv}
                    isActive={activeConversationId === conv.id}
                    layoutScope={isMobile ? 'mobile' : 'desktop'}
                    onSelect={(selected) => {
                      onSelectConversation?.(selected);
                      if (isMobile) onCollapse?.();
                    }}
                    onRename={onRenameConversation}
                    onTogglePin={onTogglePinConversation}
                    onDelete={onDeleteConversation}
                  />
                ))}
              </div>
            ))
          )}
        </div>
      </div>

      {isMobile && user && (
        <div className="flex items-center gap-2.5 border-t border-outline-variant pt-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent-container font-label text-[12px] font-semibold text-accent">
            {userInitial}
          </span>
          <span className="truncate font-label text-[13.5px] font-medium text-on-surface">
            {user.name || user.email}
          </span>
        </div>
      )}
    </div>
  );
}

/**
 * Collapsible desktop conversation sidebar (w-64 <-> w-14 icon rail) and animated mobile Chakra Drawer.
 */
export default function ChatSidebar({
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  groupedConversations = [],
  activeConversationId = null,
  isLoading = false,
  user,
  onSelectConversation,
  onNewChat,
  onOpenSearch,
  onRenameConversation,
  onTogglePinConversation,
  onDeleteConversation,
}) {
  const { sidebarTransition } = useChatAnimation();

  return (
    <>
      {/* Desktop Sidebar (Expands to w-64 or Collapses to w-14 Icon Rail matching Stitch Screen 10) */}
      <motion.aside
        aria-label="Conversation history"
        initial={false}
        animate={{ width: isCollapsed ? 56 : 256 }}
        transition={sidebarTransition}
        className="hidden md:flex shrink-0 flex-col border-r border-outline-variant bg-sidebar overflow-hidden"
      >
        {isCollapsed ? (
          <div className="flex h-full w-14 flex-col items-center gap-3 py-4">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface cursor-pointer"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onNewChat}
              aria-label="New chat"
              title="New chat"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-outline bg-surface-container text-accent transition-colors duration-120 hover:bg-surface-container-high cursor-pointer"
            >
              <SquarePen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search chats"
              title="Search chats (⌘K)"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            <Link
              to="/library"
              aria-label="My Library"
              title="My Library"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] text-on-surface-variant transition-colors duration-120 hover:bg-surface-container hover:text-on-surface"
            >
              <Library className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="h-full w-64 p-3.5">
            <ExpandedSidebarBody
              groupedConversations={groupedConversations}
              activeConversationId={activeConversationId}
              isLoading={isLoading}
              user={user}
              onSelectConversation={onSelectConversation}
              onNewChat={onNewChat}
              onOpenSearch={onOpenSearch}
              onCollapse={onToggleCollapse}
              onRenameConversation={onRenameConversation}
              onTogglePinConversation={onTogglePinConversation}
              onDeleteConversation={onDeleteConversation}
            />
          </div>
        )}
      </motion.aside>

      {/* Mobile History Drawer */}
      <Drawer.Root
        open={isMobileOpen}
        onOpenChange={(details) => {
          if (!details.open) onCloseMobile?.();
        }}
        placement="start"
      >
        <Portal>
          <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] md:hidden" />
          <Drawer.Positioner className="fixed inset-0 z-50 flex justify-start md:hidden">
            <Drawer.Content className="h-full w-80 max-w-[86vw] border-r border-outline bg-sidebar p-4 shadow-2xl outline-none">
              <Drawer.Title className="sr-only">Conversation history</Drawer.Title>
              <ExpandedSidebarBody
                groupedConversations={groupedConversations}
                activeConversationId={activeConversationId}
                isLoading={isLoading}
                user={user}
                onSelectConversation={onSelectConversation}
                onNewChat={onNewChat}
                onOpenSearch={onOpenSearch}
                onCollapse={onCloseMobile}
                onRenameConversation={onRenameConversation}
                onTogglePinConversation={onTogglePinConversation}
                onDeleteConversation={onDeleteConversation}
                isMobile
              />
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </>
  );
}
