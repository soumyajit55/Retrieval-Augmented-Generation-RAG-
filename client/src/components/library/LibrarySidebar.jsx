import { Link } from 'react-router-dom';
import { Drawer, Portal } from '@chakra-ui/react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Clock,
  FileText,
  Folder,
  Image as ImageIcon,
  MessageSquare,
  PanelLeftClose,
  X,
} from 'lucide-react';

const EDITORIAL_EASE = [0.22, 1, 0.36, 1];

function SidebarContent({
  counts,
  section,
  fileTypeFilter,
  recentConversations,
  activeConversationId,
  onSelectSection,
  onSelectFileType,
  onSelectConversation,
  onClose,
  isMobile = false,
}) {
  const prefersReducedMotion = useReducedMotion();

  const libraryItems = [
    {
      id: 'all',
      label: 'All files',
      count: counts.all,
      icon: Folder,
      isActive: section === 'all' && fileTypeFilter === 'all',
      onClick: () => {
        onSelectSection('all');
        if (isMobile) onClose?.();
      },
    },
    {
      id: 'conversations',
      label: 'Conversations',
      count: counts.conversations,
      icon: MessageSquare,
      isActive: section === 'conversations',
      onClick: () => {
        onSelectSection('conversations');
        if (isMobile) onClose?.();
      },
    },
    {
      id: 'recent',
      label: 'Recent',
      count: counts.recent,
      icon: Clock,
      isActive: section === 'recent',
      onClick: () => {
        onSelectSection('recent');
        if (isMobile) onClose?.();
      },
    },
  ];

  const fileTypeItems = [
    { id: 'pdf', label: 'PDF documents', count: counts.pdf, color: '#C98474', icon: FileText },
    { id: 'docx', label: 'Word documents', count: counts.docx, color: '#7FA3C4', icon: FileText },
    { id: 'img', label: 'Images', count: counts.img, color: 'var(--sb-accent)', icon: ImageIcon },
    { id: 'txt', label: 'Text files', count: counts.txt, color: 'var(--sb-on-surface-variant)', icon: FileText },
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-6">
      <div className="flex flex-col gap-6">
        {/* Sidebar Header */}
        <div className="flex items-center justify-between px-2">
          <span className="font-label text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            Workspace
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label={isMobile ? 'Close workspace menu' : 'Collapse sidebar'}
            title={isMobile ? 'Close workspace menu' : 'Collapse sidebar'}
            className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-on-surface-variant transition-colors duration-150 hover:bg-surface-container hover:text-on-surface cursor-pointer"
          >
            {isMobile ? <X className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {/* LIBRARY GROUP */}
        <div className="flex flex-col gap-1">
          <span className="px-2.5 pb-1 font-label text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            Library
          </span>
          {libraryItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                aria-current={item.isActive ? 'page' : undefined}
                className={`relative flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left font-label text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  item.isActive
                    ? 'text-accent'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                {item.isActive && (
                  <motion.span
                    layoutId={isMobile ? 'library-sidebar-mobile-active' : 'library-sidebar-desktop-active'}
                    transition={{
                      duration: prefersReducedMotion ? 0.01 : 0.2,
                      ease: EDITORIAL_EASE,
                    }}
                    className="absolute inset-0 rounded-[8px] border border-outline bg-accent-container/60"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span
                  className={`relative z-10 font-mono text-[12px] tabular-nums ${
                    item.isActive ? 'text-accent' : 'text-on-surface-variant'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* FILE TYPES GROUP */}
        <div className="flex flex-col gap-1">
          <span className="px-2.5 pb-1 font-label text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            File types
          </span>
          {fileTypeItems.map((item) => {
            const Icon = item.icon;
            const isActive = section === 'all' && fileTypeFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectFileType(isActive ? 'all' : item.id);
                  if (isMobile) onClose?.();
                }}
                aria-pressed={isActive}
                className={`relative flex w-full items-center justify-between rounded-[8px] px-2.5 py-2 text-left font-label text-[13.5px] font-medium transition-colors duration-150 cursor-pointer ${
                  isActive
                    ? 'border border-outline bg-surface-container text-on-surface'
                    : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" style={{ color: item.color }} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                <span className="font-mono text-[12px] tabular-nums text-on-surface-variant">
                  {item.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* RECENT CONVERSATIONS GROUP */}
        <div className="flex flex-col gap-1">
          <span className="px-2.5 pb-1 font-label text-[11px] font-medium uppercase tracking-[0.08em] text-on-surface-variant">
            Recent conversations
          </span>
          {recentConversations.length === 0 ? (
            <p className="px-2.5 py-1.5 font-body text-[13px] text-on-surface-variant/80">
              No conversations yet.
            </p>
          ) : (
            <div className="flex flex-col gap-0.5">
              {recentConversations.slice(0, 4).map((conversation) => {
                const isSelected = activeConversationId === conversation.id;
                return (
                  <button
                    key={conversation.id}
                    type="button"
                    onClick={() => {
                      onSelectConversation(conversation);
                      if (isMobile) onClose?.();
                    }}
                    title={conversation.title}
                    className={`flex w-full items-center gap-2.5 rounded-[8px] px-2.5 py-1.5 text-left font-body text-[13px] transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-surface-container text-on-surface'
                        : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <MessageSquare
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? 'text-accent' : 'text-on-surface-variant'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{conversation.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Footer */}
      <div className="border-t border-outline-variant px-2 pt-4">
        <p className="font-body text-[12.5px] leading-relaxed text-on-surface-variant">
          Upload new materials in{' '}
          <Link to="/chat" className="font-medium text-accent hover:underline">
            Chatbot
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

/**
 * Collapsible desktop workspace sidebar and responsive mobile Chakra drawer.
 */
export default function LibrarySidebar({
  isCollapsed,
  onCollapseDesktop,
  isMobileOpen,
  onCloseMobile,
  counts,
  section,
  fileTypeFilter,
  recentConversations = [],
  activeConversationId = null,
  onSelectSection,
  onSelectFileType,
  onSelectConversation,
}) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <motion.aside
        aria-label="Library navigation"
        initial={false}
        animate={{
          width: isCollapsed ? 0 : 256,
          opacity: isCollapsed ? 0 : 1,
        }}
        transition={{
          duration: prefersReducedMotion ? 0.01 : 0.24,
          ease: EDITORIAL_EASE,
        }}
        className={`hidden lg:flex shrink-0 overflow-hidden bg-sidebar ${
          isCollapsed ? 'border-r-0' : 'border-r border-outline-variant'
        }`}
      >
        <div className="w-64 shrink-0 p-4">
          <SidebarContent
            counts={counts}
            section={section}
            fileTypeFilter={fileTypeFilter}
            recentConversations={recentConversations}
            activeConversationId={activeConversationId}
            onSelectSection={onSelectSection}
            onSelectFileType={onSelectFileType}
            onSelectConversation={onSelectConversation}
            onClose={onCollapseDesktop}
          />
        </div>
      </motion.aside>

      {/* Mobile / Tablet Chakra Drawer */}
      <Drawer.Root
        open={isMobileOpen}
        onOpenChange={(details) => {
          if (!details.open) onCloseMobile?.();
        }}
        placement="start"
      >
        <Portal>
          <Drawer.Backdrop className="fixed inset-0 z-50 bg-surface/75 backdrop-blur-sm lg:hidden" />
          <Drawer.Positioner className="fixed inset-0 z-50 flex justify-start lg:hidden">
            <Drawer.Content className="h-full w-72 max-w-[85vw] border-r border-outline bg-sidebar p-4 shadow-2xl outline-none">
              <Drawer.Title className="sr-only">Workspace navigation</Drawer.Title>
              <SidebarContent
                counts={counts}
                section={section}
                fileTypeFilter={fileTypeFilter}
                recentConversations={recentConversations}
                activeConversationId={activeConversationId}
                onSelectSection={onSelectSection}
                onSelectFileType={onSelectFileType}
                onSelectConversation={onSelectConversation}
                onClose={onCloseMobile}
                isMobile
              />
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </>
  );
}
