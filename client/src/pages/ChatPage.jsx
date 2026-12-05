import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Menu, MessageSquare, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getStoredDocuments } from '../lib/api';
import { useChatAnimation } from '../hooks/useChatAnimation';
import { useConversations } from '../hooks/useConversations';
import { useFileUpload } from '../hooks/useFileUpload';
import { useDocumentPreview } from '../hooks/useDocumentPreview';
import { useChatScroll } from '../hooks/useChatScroll';
import { useChat } from '../hooks/useChat';
import ChatLayout from '../components/chat/ChatLayout';
import ChatSidebar from '../components/chat/ChatSidebar';
import ChatSearchModal from '../components/chat/ChatSearchModal';
import ChatHeader from '../components/chat/ChatHeader';
import ChatWelcome from '../components/chat/ChatWelcome';
import ChatMessages from '../components/chat/ChatMessages';
import ChatComposer from '../components/chat/ChatComposer';
import ScrollToBottomButton from '../components/chat/ScrollToBottomButton';
import LibraryFilePickerModal from '../components/chat/LibraryFilePickerModal';
import ChatDeleteModal from '../components/chat/ChatDeleteModal';

const DocumentPreviewModal = lazy(() => import('../components/chat/DocumentPreviewModal'));

/**
 * Primary Second Brain AI Chatbot workspace orchestrating welcome state,
 * multi-turn grounded RAG streaming, interactive citations, lazy document viewer,
 * sidebar history CRUD, and seamless My Library continuation.
 */
export default function ChatPage() {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const { user, logout } = useAuth();
  const { pageTransition, toastTransition } = useChatAnimation();

  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isLibraryPickerOpen, setIsLibraryPickerOpen] = useState(false);
  const [conversationToDelete, setConversationToDelete] = useState(null);
  const [draftsByKey, setDraftsByKey] = useState({});
  const [focusTrigger, setFocusTrigger] = useState(0);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const activeKey = conversationId || '__new__';
  const restoredFromLibrary = Boolean(location.state?.fromLibrary);

  const showToast = useCallback((message, tone = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 4000);
  }, []);

  useEffect(() => () => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
  }, []);

  const handleAuthError = useCallback(() => {
    logout();
    navigate('/login', { replace: true });
  }, [logout, navigate]);

  // Fetch Library documents cleanly via TanStack Query for "Choose from My Library" + citation lookup
  const documentsQuery = useQuery({
    queryKey: ['documents', user?.email || 'anonymous'],
    enabled: Boolean(user?.email),
    queryFn: async () => {
      try {
        const items = await getStoredDocuments(user.email);
        return Array.isArray(items) ? items : [];
      } catch (err) {
        if (err?.status === 401) handleAuthError();
        throw err;
      }
    },
  });
  const libraryDocuments = useMemo(
    () => (user?.email ? (documentsQuery.data || []) : []),
    [user?.email, documentsQuery.data],
  );

  const {
    conversations,
    groupedConversations,
    isLoading: isConversationsLoading,
    upsertConversationInCache,
    renameConversation,
    togglePinConversation,
    deleteConversation,
    isDeletingConversation,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
  } = useConversations(user?.email, { onAuthError: handleAuthError });

  const {
    attachments,
    readyDocumentIds,
    isUploadingAny,
    addFiles,
    addExistingLibraryDocs,
    retryUpload,
    removeAttachment,
    clearAttachments,
  } = useFileUpload(user?.email, { onAuthError: handleAuthError });

  const {
    isOpen: isPreviewOpen,
    previewTarget,
    viewerData,
    isLoading: isPreviewLoading,
    error: previewError,
    openPreview,
    closePreview,
    setActiveCitationIndex,
    downloadCurrentFile,
  } = useDocumentPreview(user?.email, { onAuthError: handleAuthError });

  const handleNavigateToThread = useCallback((newThreadId) => {
    if (!newThreadId) return;
    navigate(`/chat/${encodeURIComponent(newThreadId)}`, { replace: true });
  }, [navigate]);

  const {
    activeConversation,
    activeDocIds,
    messages,
    currentStream,
    currentError,
    isGenerating,
    sendMessage,
    stopGenerating,
    retryLastFailed,
    clearError,
  } = useChat({
    ownerEmail: user?.email,
    conversationIdFromUrl: conversationId,
    conversations,
    libraryDocuments,
    upsertConversationInCache,
    onNavigateToThread: handleNavigateToThread,
    onAuthError: handleAuthError,
  });

  const {
    scrollContainerRef,
    showJumpButton,
    handleScroll,
    scrollToBottom,
  } = useChatScroll({
    threadId: activeConversation?.id || conversationId,
    messageCount: messages.length,
    streamingContent: currentStream?.answerText,
  });

  // Global ⌘K / Ctrl+K shortcut to search conversations
  useEffect(() => {
    const handleKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const currentDraft = draftsByKey[activeKey] || '';
  const setCurrentDraft = useCallback((nextValue) => {
    setDraftsByKey((current) => ({ ...current, [activeKey]: nextValue }));
  }, [activeKey]);

  const handleNewChat = useCallback(() => {
    clearError();
    clearAttachments();
    closePreview();
    navigate('/chat');
    setFocusTrigger((n) => n + 1);
  }, [clearError, clearAttachments, closePreview, navigate]);

  const handleSelectConversation = useCallback((conversation) => {
    if (!conversation?.id) return;
    clearAttachments();
    closePreview();
    navigate(`/chat/${encodeURIComponent(conversation.id)}`);
  }, [clearAttachments, closePreview, navigate]);

  const handleRenameConversation = useCallback(async (id, newTitle) => {
    try {
      await renameConversation(id, newTitle);
      showToast('Conversation renamed');
    } catch (err) {
      showToast(err?.message || 'Unable to rename conversation.', 'error');
    }
  }, [renameConversation, showToast]);

  const handleTogglePinConversation = useCallback(async (id, pinned) => {
    try {
      await togglePinConversation(id, pinned);
      showToast(pinned ? 'Conversation pinned' : 'Conversation unpinned');
    } catch (err) {
      showToast(err?.message || 'Unable to update pin state.', 'error');
    }
  }, [togglePinConversation, showToast]);

  const handleConfirmDeleteConversation = useCallback(async (conv) => {
    if (!conv?.id) return;
    try {
      await deleteConversation(conv.id);
      setConversationToDelete(null);
      if (conversationId === conv.id) {
        navigate('/chat', { replace: true });
      }
      showToast('Conversation deleted. Uploaded documents remain in My Library.');
    } catch (err) {
      showToast(err?.message || 'Unable to delete conversation.', 'error');
    }
  }, [deleteConversation, conversationId, navigate, showToast]);

  const handleSend = useCallback(async () => {
    const trimmed = currentDraft.trim();
    if (!trimmed || isGenerating || isUploadingAny) return;

    const readyItems = attachments.filter((item) => item.status === 'ready' && item.documentId);
    const docIdsToSend = readyDocumentIds;
    const fileNamesToSend = readyItems.map((item) => item.name);

    setCurrentDraft('');
    clearAttachments();

    const result = await sendMessage({
      question: trimmed,
      documentIds: docIdsToSend,
      fileNames: fileNamesToSend,
      attachmentsPayload: readyItems,
    });

    if (result?.aborted) {
      setCurrentDraft(trimmed);
    } else if (result?.ok) {
      queryClient.invalidateQueries({ queryKey: ['documents', user?.email] });
    }
  }, [
    currentDraft,
    isGenerating,
    isUploadingAny,
    attachments,
    readyDocumentIds,
    setCurrentDraft,
    clearAttachments,
    sendMessage,
    queryClient,
    user?.email,
  ]);

  const resolveDocumentForCitation = useCallback((citation) => {
    if (!citation) return null;
    if (citation.document_id) {
      const byId = libraryDocuments.find((doc) => doc.id === citation.document_id);
      if (byId) return byId;
    }
    const sourceName = (citation.source_file || citation.source || '').trim().toLowerCase();
    if (!sourceName) return null;

    // Prefer documents attached to the current thread before general library search
    const threadMatch = activeDocIds
      .map((entry) => entry.document)
      .find((doc) => doc && doc.name.trim().toLowerCase() === sourceName);
    if (threadMatch) return threadMatch;

    return libraryDocuments.find((doc) => doc.name.trim().toLowerCase() === sourceName) || null;
  }, [libraryDocuments, activeDocIds]);

  const handleOpenCitation = useCallback((citation, citationIndex = 0, turnCitations = []) => {
    const matchedDoc = resolveDocumentForCitation(citation);
    if (!matchedDoc) {
      showToast(
        'This source document is no longer in My Library, though the cited excerpt remains saved.',
        'error',
      );
      return;
    }
    openPreview({
      document: matchedDoc,
      citations: turnCitations.length > 0 ? turnCitations : [citation],
      activeCitationIndex: citationIndex,
    });
  }, [resolveDocumentForCitation, openPreview, showToast]);

  const handleOpenAttachment = useCallback((docRef) => {
    const resolved = libraryDocuments.find((doc) => doc.id === docRef?.id)
      || libraryDocuments.find((doc) => doc.name === docRef?.name);
    if (!resolved) {
      showToast('This document is no longer available in My Library.', 'error');
      return;
    }
    const threadCitations = (activeConversation?.messages || []).flatMap((m) => m.citations || []);
    const relatedIdx = threadCitations.findIndex(
      (c) => c.document_id === resolved.id || c.source_file === resolved.name,
    );
    openPreview({
      document: resolved,
      citations: relatedIdx >= 0 ? threadCitations : [],
      activeCitationIndex: Math.max(0, relatedIdx),
    });
  }, [libraryDocuments, activeConversation, openPreview, showToast]);

  const handleViewThreadSources = useCallback(() => {
    const firstSurviving = activeDocIds.find((entry) => entry.document)?.document;
    if (!firstSurviving) {
      showToast('Attached documents for this thread are no longer in My Library.', 'error');
      return;
    }
    const allCitations = (activeConversation?.messages || []).flatMap((m) => m.citations || []);
    openPreview({
      document: firstSurviving,
      citations: allCitations,
      activeCitationIndex: 0,
    });
  }, [activeDocIds, activeConversation, openPreview, showToast]);

  const handleSwitchCitationInModal = useCallback((nextIndex) => {
    const targetCitations = previewTarget?.citations || [];
    const targetCit = targetCitations[nextIndex];
    if (!targetCit) return;

    const targetDoc = resolveDocumentForCitation(targetCit);
    if (targetDoc && targetDoc.id !== previewTarget?.document?.id) {
      openPreview({
        document: targetDoc,
        citations: targetCitations,
        activeCitationIndex: nextIndex,
      });
    } else {
      setActiveCitationIndex(nextIndex);
    }
  }, [previewTarget, resolveDocumentForCitation, openPreview, setActiveCitationIndex]);

  const threadAttachments = useMemo(() => {
    if (!activeConversation) return [];
    const ids = activeConversation.documentIds || [];
    const names = activeConversation.fileNames || [];
    const docMap = new Map(libraryDocuments.map((d) => [d.id, d]));

    if (ids.length > 0) {
      return ids.map((id, idx) => {
        const stored = docMap.get(id);
        if (stored) return stored;
        return {
          id,
          name: names[idx] || 'Removed document',
          isDeleted: libraryDocuments.length > 0,
        };
      });
    }
    return names.map((name) => ({ name }));
  }, [activeConversation, libraryDocuments]);

  const isWelcomeMode = !conversationId && messages.length === 0 && !isGenerating && !currentError;
  const activeSourceCount = threadAttachments.length;
  const isMissingThread = Boolean(
    conversationId
    && !isConversationsLoading
    && !activeConversation
    && messages.length === 0
    && !isGenerating,
  );

  const followUpPlaceholder = activeConversation?.fileNames?.length
    ? `Ask a follow-up about ${activeConversation.fileNames[0]}${
      activeConversation.fileNames.length > 1
        ? ` or ${activeConversation.fileNames.length - 1} more source${
          activeConversation.fileNames.length > 2 ? 's' : ''
        }`
        : ''
    }...`
    : 'Ask a follow-up question...';

  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      transition={pageTransition.transition}
      className="relative"
    >
      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={toastTransition.initial}
            animate={toastTransition.animate}
            exit={toastTransition.exit}
            transition={toastTransition.transition}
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

      <ChatLayout
        sidebar={
          <ChatSidebar
            isCollapsed={isSidebarCollapsed}
            onToggleCollapse={() => setIsSidebarCollapsed((c) => !c)}
            isMobileOpen={isMobileDrawerOpen}
            onCloseMobile={() => setIsMobileDrawerOpen(false)}
            groupedConversations={groupedConversations}
            activeConversationId={conversationId || activeConversation?.id || null}
            isLoading={isConversationsLoading}
            user={user}
            onSelectConversation={handleSelectConversation}
            onNewChat={handleNewChat}
            onOpenSearch={() => setIsSearchOpen(true)}
            onRenameConversation={handleRenameConversation}
            onTogglePinConversation={handleTogglePinConversation}
            onDeleteConversation={(conv) => setConversationToDelete(conv)}
          />
        }
      >
        {isWelcomeMode ? (
          <ChatWelcome
            user={user}
            draft={currentDraft}
            onDraftChange={setCurrentDraft}
            attachments={attachments}
            isUploadingAny={isUploadingAny}
            isGenerating={isGenerating}
            focusTrigger={focusTrigger}
            onRequestFocus={() => setFocusTrigger((n) => n + 1)}
            onOpenMobileSidebar={() => setIsMobileDrawerOpen(true)}
            onAddFiles={addFiles}
            onOpenLibraryPicker={() => setIsLibraryPickerOpen(true)}
            onRemoveAttachment={removeAttachment}
            onRetryUpload={retryUpload}
            onSend={handleSend}
            onStopGenerating={stopGenerating}
          />
        ) : isMissingThread ? (
          <div className="flex flex-1 flex-col">
            <div className="flex items-center px-4 pt-3 md:hidden">
              <button
                type="button"
                onClick={() => setIsMobileDrawerOpen(true)}
                aria-label="Open chat history"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-outline bg-surface-container-low text-on-surface cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-outline bg-surface-container text-accent">
                <MessageSquare className="h-5 w-5" />
              </div>
              <div className="flex max-w-md flex-col gap-1.5">
                <h1 className="font-headline text-[22px] font-medium text-on-surface">
                  Conversation not found
                </h1>
                <p className="font-body text-[14px] text-on-surface-variant">
                  This conversation may have been deleted or belongs to another account.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleNewChat}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] bg-primary px-4 py-2 font-label text-[13.5px] font-medium text-on-primary hover:bg-on-accent-container cursor-pointer"
                >
                  Start a new chat
                </button>
                <Link
                  to="/library"
                  className="inline-flex min-h-[40px] items-center justify-center rounded-[8px] border border-outline bg-surface-container px-4 py-2 font-label text-[13.5px] font-medium text-on-surface hover:bg-surface-container-high"
                >
                  Go to My Library
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <>
            <ChatHeader
              conversation={activeConversation}
              restoredFromLibrary={restoredFromLibrary}
              sourceCount={activeSourceCount}
              onOpenMobileSidebar={() => setIsMobileDrawerOpen(true)}
              onViewSources={handleViewThreadSources}
            />

            {/* Scrollable Message Thread Stream */}
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 sm:py-8"
            >
              {isConversationsLoading && !activeConversation && messages.length === 0 ? (
                <div className="mx-auto flex w-full max-w-[820px] flex-col gap-6 animate-pulse">
                  <div className="ml-auto h-14 w-64 rounded-[14px] bg-surface-container" />
                  <div className="h-28 w-full rounded-[12px] bg-surface-container-low" />
                </div>
              ) : (
                <ChatMessages
                  messages={messages}
                  threadAttachments={threadAttachments}
                  currentStream={currentStream}
                  currentError={currentError}
                  isGenerating={isGenerating}
                  scrollContainerRef={scrollContainerRef}
                  onOpenAttachment={handleOpenAttachment}
                  onOpenCitation={handleOpenCitation}
                  onRetry={retryLastFailed}
                  onDismissError={clearError}
                />
              )}
            </div>

            {/* Jump to Latest + Sticky Bottom Composer */}
            <div className="relative z-20 bg-surface/95 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:px-6">
              <div className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2">
                <div className="pointer-events-auto">
                  <ScrollToBottomButton
                    visible={showJumpButton}
                    onClick={() => scrollToBottom('smooth')}
                  />
                </div>
              </div>

              <div className="mx-auto flex max-w-3xl flex-col gap-2">
                <ChatComposer
                  draft={currentDraft}
                  onDraftChange={setCurrentDraft}
                  attachments={attachments}
                  activeDocCount={activeSourceCount + readyDocumentIds.length}
                  isUploadingAny={isUploadingAny}
                  isGenerating={isGenerating}
                  placeholder={followUpPlaceholder}
                  variant="active"
                  focusTrigger={focusTrigger}
                  onAddFiles={addFiles}
                  onOpenLibraryPicker={() => setIsLibraryPickerOpen(true)}
                  onRemoveAttachment={removeAttachment}
                  onRetryUpload={retryUpload}
                  onSend={handleSend}
                  onStopGenerating={stopGenerating}
                />
                <p className="text-center font-body text-[11.5px] text-on-surface-variant">
                  Second Brain can make mistakes. Check the sources.
                </p>
              </div>
            </div>
          </>
        )}
      </ChatLayout>

      {/* Command-Palette History Search Modal */}
      <ChatSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        conversations={conversations}
        onSelectConversation={handleSelectConversation}
      />

      {/* Library File Picker Modal */}
      <LibraryFilePickerModal
        isOpen={isLibraryPickerOpen}
        onClose={() => setIsLibraryPickerOpen(false)}
        documents={libraryDocuments}
        alreadyAttachedIds={[
          ...readyDocumentIds,
          ...(activeConversation?.documentIds || []),
        ]}
        onAttachSelected={addExistingLibraryDocs}
      />

      {/* Delete Conversation Confirmation Modal */}
      <ChatDeleteModal
        conversation={conversationToDelete}
        isOpen={Boolean(conversationToDelete)}
        isDeleting={isDeletingConversation}
        onClose={() => setConversationToDelete(null)}
        onConfirm={handleConfirmDeleteConversation}
      />

      {/* Lazy-Loaded Universal Document Preview Modal */}
      {isPreviewOpen && (
        <Suspense fallback={null}>
          <DocumentPreviewModal
            isOpen={isPreviewOpen}
            previewTarget={previewTarget}
            viewerData={viewerData}
            isLoading={isPreviewLoading}
            error={previewError}
            onClose={closePreview}
            onDownload={downloadCurrentFile}
            onSelectCitationIndex={handleSwitchCitationInModal}
          />
        </Suspense>
      )}
    </motion.div>
  );
}
