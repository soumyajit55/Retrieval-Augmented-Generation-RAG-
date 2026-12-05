import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { askChatStream } from '../lib/api';

/**
 * Manages active chat session turns, real SSE streaming with RAF chunk buffering,
 * cancellation (Stop), error recovery + Retry, and synchronization with stored conversations.
 */
export function useChat({
  ownerEmail,
  conversationIdFromUrl,
  conversations = [],
  libraryDocuments = [],
  upsertConversationInCache,
  onNavigateToThread,
  onAuthError,
}) {
  const queryClient = useQueryClient();
  const activeKey = conversationIdFromUrl || '__new__';

  const [optimisticState, setOptimisticState] = useState(null);
  const [streamState, setStreamState] = useState(null);
  const [errorState, setErrorState] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const abortControllerRef = useRef(null);
  const streamTextBufferRef = useRef('');
  const flushFrameRef = useRef(null);
  const inFlightRef = useRef(false);
  const onAuthErrorRef = useRef(onAuthError);

  useEffect(() => {
    onAuthErrorRef.current = onAuthError;
  }, [onAuthError]);

  const cancelPendingFlush = useCallback(() => {
    if (flushFrameRef.current) {
      window.cancelAnimationFrame(flushFrameRef.current);
      flushFrameRef.current = null;
    }
  }, []);

  useEffect(() => () => {
    cancelPendingFlush();
    abortControllerRef.current?.abort();
  }, [cancelPendingFlush]);

  // Cancel active generation cleanly when switching accounts
  useEffect(() => {
    if (!ownerEmail) {
      abortControllerRef.current?.abort();
      cancelPendingFlush();
    }
  }, [ownerEmail, cancelPendingFlush]);

  const activeConversation = useMemo(() => {
    if (!conversationIdFromUrl) return null;
    return conversations.find(
      (conv) => conv.id === conversationIdFromUrl || conv.threadId === conversationIdFromUrl,
    ) || null;
  }, [conversations, conversationIdFromUrl]);

  const activeDocIds = useMemo(() => {
    const ids = activeConversation?.documentIds || [];
    const docMap = new Map(libraryDocuments.map((doc) => [doc.id, doc]));
    return ids.map((id) => ({
      id,
      document: docMap.get(id) || null,
      isDeleted: libraryDocuments.length > 0 && !docMap.has(id),
    }));
  }, [activeConversation, libraryDocuments]);

  const messages = useMemo(() => {
    const base = activeConversation?.messages || [];
    if (optimisticState && optimisticState.key === activeKey) {
      return [
        ...base,
        {
          id: optimisticState.id,
          question: optimisticState.question,
          fileNames: optimisticState.fileNames,
          documentIds: optimisticState.documentIds,
          isPendingUserTurn: true,
          answer: '',
          citations: [],
          created_at: optimisticState.created_at,
        },
      ];
    }
    return base;
  }, [activeConversation, optimisticState, activeKey]);

  const currentStream = streamState && streamState.key === activeKey ? streamState : null;
  const currentError = errorState && errorState.key === activeKey ? errorState : null;

  const clearError = useCallback(() => {
    setErrorState(null);
  }, []);

  const stopGenerating = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    cancelPendingFlush();
    inFlightRef.current = false;
    setIsGenerating(false);
    setOptimisticState(null);
    setStreamState(null);
  }, [cancelPendingFlush]);

  const sendMessage = useCallback(async ({
    question,
    documentIds = [],
    fileNames = [],
    attachmentsPayload = [],
  }) => {
    const trimmed = String(question || '').trim();
    if (!trimmed || !ownerEmail || inFlightRef.current) return { ok: false };

    inFlightRef.current = true;
    const requestKey = conversationIdFromUrl || '__new__';
    const controller = new AbortController();
    abortControllerRef.current = controller;
    streamTextBufferRef.current = '';

    setErrorState(null);
    setIsGenerating(true);
    setOptimisticState({
      key: requestKey,
      id: `pending-${Date.now()}`,
      question: trimmed,
      fileNames,
      documentIds,
      created_at: new Date().toISOString(),
    });
    setStreamState({
      key: requestKey,
      statusStage: documentIds.length > 0 ? 'Reading attached documents…' : 'Preparing your answer…',
      answerText: '',
      citations: [],
      fileNames,
      documentIds,
    });

    const flushDelta = () => {
      flushFrameRef.current = null;
      const latestText = streamTextBufferRef.current;
      setStreamState((current) => (current ? { ...current, answerText: latestText } : null));
    };

    try {
      const donePayload = await askChatStream({
        question: trimmed,
        conversationId: conversationIdFromUrl || undefined,
        documentIds,
        ownerEmail,
        signal: controller.signal,
        onStatus: (statusPayload) => {
          setStreamState((current) =>
            current && statusPayload?.stage
              ? { ...current, statusStage: statusPayload.stage }
              : current);
        },
        onMeta: (metaPayload) => {
          setStreamState((current) =>
            current
              ? {
                ...current,
                citations: Array.isArray(metaPayload?.citations) ? metaPayload.citations : current.citations,
                documentIds: Array.isArray(metaPayload?.document_ids) ? metaPayload.document_ids : current.documentIds,
                fileNames: Array.isArray(metaPayload?.file_names) ? metaPayload.file_names : current.fileNames,
              }
              : current);
        },
        onDelta: (chunkText) => {
          if (!chunkText) return;
          streamTextBufferRef.current += chunkText;
          if (!flushFrameRef.current) {
            flushFrameRef.current = window.requestAnimationFrame(flushDelta);
          }
        },
        onDone: (finalPayload) => {
          cancelPendingFlush();
          if (finalPayload?.conversation) {
            const saved = upsertConversationInCache?.(finalPayload.conversation);
            if (!conversationIdFromUrl && saved?.id) {
              onNavigateToThread?.(saved.id);
            }
          }
          queryClient.invalidateQueries({ queryKey: ['documents', ownerEmail] });
        },
      });

      setOptimisticState(null);
      setStreamState(null);
      inFlightRef.current = false;
      setIsGenerating(false);
      abortControllerRef.current = null;
      return { ok: true, conversation: donePayload?.conversation || null };
    } catch (err) {
      cancelPendingFlush();
      inFlightRef.current = false;
      setIsGenerating(false);
      abortControllerRef.current = null;

      if (err?.name === 'AbortError') {
        setOptimisticState(null);
        setStreamState(null);
        return { ok: false, aborted: true };
      }

      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }

      setOptimisticState(null);
      setStreamState(null);
      setErrorState({
        key: requestKey,
        title: 'Could not generate a response',
        message: err?.message || 'The connection to the document service failed. Your message and attached files are preserved.',
        retryPayload: { question: trimmed, documentIds, fileNames, attachmentsPayload },
      });
      return { ok: false, error: err };
    }
  }, [
    ownerEmail,
    conversationIdFromUrl,
    cancelPendingFlush,
    upsertConversationInCache,
    onNavigateToThread,
    queryClient,
  ]);

  const retryLastFailed = useCallback(() => {
    const payload = currentError?.retryPayload;
    if (!payload) return null;
    return sendMessage(payload);
  }, [currentError, sendMessage]);

  return {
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
  };
}
