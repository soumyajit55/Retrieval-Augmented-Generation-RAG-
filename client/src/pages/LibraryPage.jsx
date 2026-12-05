import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, RefreshCw, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLibraryDocuments } from '../hooks/useLibraryDocuments';
import { useLibraryConversations } from '../hooks/useLibraryConversations';
import { useLibraryFilters } from '../hooks/useLibraryFilters';
import LibrarySidebar from '../components/library/LibrarySidebar';
import LibraryHeader from '../components/library/LibraryHeader';
import LibraryToolbar from '../components/library/LibraryToolbar';
import RecentConversations from '../components/library/RecentConversations';
import DocumentTable from '../components/library/DocumentTable';
import DocumentGrid from '../components/library/DocumentGrid';
import ConversationHistory from '../components/library/ConversationHistory';
import DocumentDetailsDrawer from '../components/library/DocumentDetailsDrawer';
import DeleteDocumentModal from '../components/library/DeleteDocumentModal';
import LibraryEmptyState from '../components/library/LibraryEmptyState';
import LibrarySkeleton from '../components/library/LibrarySkeleton';

/**
 * Primary Second Brain My Library workspace orchestrating documents, previews,
 * deletions, filtering/search, and persistent multi-turn conversation threads.
 */
export default function LibraryPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const prefersReducedMotion = useReducedMotion();

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [selectedDocumentId, setSelectedDocumentId] = useState(null);
  const [documentToDelete, setDocumentToDelete] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, tone = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4500);
  }, []);

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  const handleAuthError = useCallback(() => {
    logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  const {
    documents,
    isLoading: isDocsLoading,
    error: docsError,
    deletingId,
    downloadingId,
    previewsById,
    previewLoadingId,
    refreshDocuments,
    loadPreview,
    downloadDocument,
    deleteDocument,
  } = useLibraryDocuments(user?.email, { onAuthError: handleAuthError });

  const {
    conversations,
    isLoading: isConvsLoading,
    error: convsError,
    refreshConversations,
  } = useLibraryConversations(user?.email, { onAuthError: handleAuthError });

  const {
    section,
    fileTypeFilter,
    sortBy,
    viewMode,
    searchQuery,
    debouncedQuery,
    isSearchActive,
    hasActiveFilters,
    counts,
    filteredDocuments,
    visibleDocuments,
    hasMoreDocuments,
    filteredConversations,
    groupedConversations,
    activeFilterChips,
    searchInputRef,
    setSortBy,
    setViewMode,
    setSearchQuery,
    selectSection,
    selectFileTypeFilter,
    resetFilters,
    loadMore,
  } = useLibraryFilters({ documents, conversations });

  const selectedDocument = useMemo(
    () => documents.find((doc) => doc.id === selectedDocumentId) || null,
    [documents, selectedDocumentId],
  );

  const relatedConversationsForSelectedDoc = useMemo(() => {
    if (!selectedDocument) return [];
    return conversations.filter((conv) => {
      const ids = conv.documentIds || [];
      return ids.includes(selectedDocument.id) || conv.documentId === selectedDocument.id;
    });
  }, [conversations, selectedDocument]);

  const handleSelectDocument = useCallback((doc) => {
    if (!doc) return;
    setSelectedDocumentId(doc.id);
    loadPreview(doc);
  }, [loadPreview]);

  const handleOpenConversation = useCallback((conversation) => {
    const targetId = conversation?.threadId || conversation?.id;
    if (!targetId) return;
    setSelectedDocumentId(null);
    navigate(`/chat/${encodeURIComponent(targetId)}`, {
      state: { fromLibrary: true },
    });
  }, [navigate]);

  const handleContinueLatestChatForDocument = useCallback((doc) => {
    if (!doc) return;
    const latest = conversations.find((conv) => {
      const ids = conv.documentIds || [];
      return ids.includes(doc.id) || conv.documentId === doc.id;
    });
    if (latest) {
      handleOpenConversation(latest);
    } else {
      handleSelectDocument(doc);
    }
  }, [conversations, handleOpenConversation, handleSelectDocument]);

  const handleDownloadDocument = useCallback(async (doc) => {
    try {
      await downloadDocument(doc);
      showToast(`Downloaded ${doc.name || 'document'}`);
    } catch (err) {
      showToast(err?.message || 'Unable to download this document.', 'error');
    }
  }, [downloadDocument, showToast]);

  const handleConfirmDelete = useCallback(async (doc) => {
    if (!doc) return;
    try {
      await deleteDocument(doc);
      queryClient.invalidateQueries({ queryKey: ['documents', user?.email] });
      queryClient.invalidateQueries({ queryKey: ['conversations', user?.email] });
      if (selectedDocumentId === doc.id) {
        setSelectedDocumentId(null);
      }
      setDocumentToDelete(null);
      showToast(`${doc.name || 'Document'} removed from library. Conversations preserved.`);
    } catch (err) {
      showToast(err?.message || 'Unable to delete document.', 'error');
    }
  }, [deleteDocument, queryClient, user, selectedDocumentId, showToast]);

  const handleRetryLoad = useCallback(() => {
    refreshDocuments();
    refreshConversations();
  }, [refreshDocuments, refreshConversations]);

  const isInitialLoading = (isDocsLoading || isConvsLoading) && documents.length === 0 && conversations.length === 0;
  const loadError = docsError || convsError;
  const isCompletelyEmpty = !isInitialLoading && !loadError && documents.length === 0 && conversations.length === 0;
  const filesSectionHeading = section === 'recent' ? 'Recent uploads (Last 7 days)' : 'All files';

  return (
    <div className="relative flex min-h-[calc(100vh-72px)] w-full bg-surface text-on-surface">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`fixed top-20 right-4 z-50 flex max-w-sm items-center gap-2.5 rounded-[10px] border px-3.5 py-2.5 shadow-2xl ${
              toast.tone === 'error'
                ? 'border-[#D97770]/45 bg-surface-container text-[#E58C86]'
                : 'border-outline bg-surface-container text-on-surface'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#E58C86]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" />
            )}
            <span className="font-body text-[13px]">{toast.message}</span>
            <button
              type="button"
              onClick={() => setToast(null)}
              aria-label="Dismiss notification"
              className="ml-auto inline-flex h-6 w-6 items-center justify-center rounded text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Workspace Sidebar (Desktop + Mobile Drawer) */}
      <LibrarySidebar
        isCollapsed={isSidebarCollapsed}
        onCollapseDesktop={() => setIsSidebarCollapsed(true)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        counts={counts}
        section={section}
        fileTypeFilter={fileTypeFilter}
        recentConversations={conversations}
        onSelectSection={selectSection}
        onSelectFileType={selectFileTypeFilter}
        onSelectConversation={handleOpenConversation}
      />

      {/* Main Content Area */}
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-7">
          <LibraryHeader
            fileCount={counts.all}
            conversationCount={counts.conversations}
            section={section}
            isSidebarCollapsed={isSidebarCollapsed}
            onExpandDesktopSidebar={() => setIsSidebarCollapsed(false)}
            onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          />

          {/* API Error Banner with Retry */}
          {loadError && !isInitialLoading && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-[10px] border border-[#D97770]/40 bg-[#D97770]/10 px-4 py-3"
            >
              <div className="flex items-center gap-2.5 text-[#E58C86]">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span className="font-body text-[13.5px]">{loadError}</span>
              </div>
              <button
                type="button"
                onClick={handleRetryLoad}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-[8px] border border-outline bg-surface-container px-3 py-1 font-label text-[12px] font-medium text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {isInitialLoading ? (
            <LibrarySkeleton />
          ) : isCompletelyEmpty ? (
            <LibraryEmptyState variant="empty" />
          ) : (
            <>
              <LibraryToolbar
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                searchInputRef={searchInputRef}
                fileTypeFilter={fileTypeFilter}
                onFileTypeChange={selectFileTypeFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                counts={counts}
                activeFilterChips={activeFilterChips}
                onResetFilters={resetFilters}
                hideViewControls={section === 'conversations'}
              />

              {section === 'conversations' ? (
                <ConversationHistory
                  groupedConversations={groupedConversations}
                  searchQuery={debouncedQuery}
                  onContinueConversation={handleOpenConversation}
                  onResetSearch={() => setSearchQuery('')}
                />
              ) : (
                <div className="flex flex-col gap-8">
                  {/* Continue Studying Strip (when not actively filtering) OR Matching Conversations when searching */}
                  {!hasActiveFilters ? (
                    <RecentConversations
                      conversations={conversations}
                      onContinueConversation={handleOpenConversation}
                      onViewAllConversations={() => selectSection('conversations')}
                    />
                  ) : (
                    isSearchActive && filteredConversations.length > 0 && (
                      <RecentConversations
                        conversations={filteredConversations}
                        searchQuery={debouncedQuery}
                        onContinueConversation={handleOpenConversation}
                        onViewAllConversations={() => selectSection('conversations')}
                      />
                    )
                  )}

                  {/* Primary Document List or Grid */}
                  {filteredDocuments.length > 0 ? (
                    viewMode === 'grid' ? (
                      <DocumentGrid
                        documents={visibleDocuments}
                        totalCount={filteredDocuments.length}
                        conversations={conversations}
                        selectedDocumentId={selectedDocumentId}
                        searchQuery={debouncedQuery}
                        heading={filesSectionHeading}
                        hasMore={hasMoreDocuments}
                        onLoadMore={loadMore}
                        onSelectDocument={handleSelectDocument}
                        onContinueLatestChat={handleContinueLatestChatForDocument}
                        onDownloadDocument={handleDownloadDocument}
                        onRequestDelete={(doc) => setDocumentToDelete(doc)}
                      />
                    ) : (
                      <DocumentTable
                        documents={visibleDocuments}
                        totalCount={filteredDocuments.length}
                        conversations={conversations}
                        selectedDocumentId={selectedDocumentId}
                        searchQuery={debouncedQuery}
                        heading={filesSectionHeading}
                        hasMore={hasMoreDocuments}
                        onLoadMore={loadMore}
                        onSelectDocument={handleSelectDocument}
                        onContinueLatestChat={handleContinueLatestChatForDocument}
                        onDownloadDocument={handleDownloadDocument}
                        onRequestDelete={(doc) => setDocumentToDelete(doc)}
                      />
                    )
                  ) : hasActiveFilters ? (
                    <LibraryEmptyState variant="filtered" onResetFilters={resetFilters} />
                  ) : (
                    <LibraryEmptyState variant="empty" />
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      {/* Document Details & Preview Drawer */}
      <DocumentDetailsDrawer
        document={selectedDocument}
        isOpen={Boolean(selectedDocument)}
        onClose={() => setSelectedDocumentId(null)}
        preview={selectedDocument ? previewsById[selectedDocument.id] : null}
        isPreviewLoading={Boolean(selectedDocument && previewLoadingId === selectedDocument.id)}
        isDownloading={Boolean(selectedDocument && downloadingId === selectedDocument.id)}
        relatedConversations={relatedConversationsForSelectedDoc}
        onDownload={handleDownloadDocument}
        onRequestDelete={(doc) => setDocumentToDelete(doc)}
        onContinueConversation={handleOpenConversation}
      />

      {/* Delete Confirmation Modal */}
      <DeleteDocumentModal
        document={documentToDelete}
        isOpen={Boolean(documentToDelete)}
        isDeleting={Boolean(documentToDelete && deletingId === documentToDelete.id)}
        onClose={() => setDocumentToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
