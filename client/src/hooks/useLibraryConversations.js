import { useCallback, useEffect, useRef, useState } from 'react';
import { getConversations, replyToConversation } from '../lib/api';

function normalizeThread(item) {
  if (!item) return null;

  const threadId = item.thread_id || item.id;
  const documentIds = Array.isArray(item.document_ids)
    ? item.document_ids.filter(Boolean)
    : (item.document_id ? [item.document_id] : []);
  const fileNames = Array.isArray(item.file_names)
    ? item.file_names.filter(Boolean)
    : (item.fileName
      ? String(item.fileName).split(',').map((name) => name.trim()).filter(Boolean)
      : []);

  let messages = Array.isArray(item.messages) ? item.messages : [];
  if (messages.length === 0 && (item.question || item.answer)) {
    messages = [{
      id: `${threadId}-turn-1`,
      question: item.question || '',
      answer: item.answer || '',
      citations: Array.isArray(item.citations) ? item.citations : [],
      created_at: item.created_at || item.updated_at || null,
    }];
  }

  const firstQuestion = messages[0]?.question || item.question || '';
  const lastTurn = messages[messages.length - 1] || {};
  const lastQuestion = lastTurn.question || firstQuestion;
  const lastAnswer = lastTurn.answer || item.answer || '';

  return {
    ...item,
    id: threadId,
    threadId,
    title: item.title || firstQuestion.slice(0, 68) || fileNames[0] || 'Untitled conversation',
    documentId: item.document_id || documentIds[0] || null,
    documentIds,
    fileNames,
    fileName: item.fileName || fileNames.join(', '),
    messages,
    firstQuestion,
    lastQuestion,
    lastAnswer,
    citations: Array.isArray(lastTurn.citations) ? lastTurn.citations : (item.citations || []),
    createdAt: item.created_at || item.updated_at || null,
    updatedAt: item.updated_at || item.created_at || null,
  };
}

/**
 * Manages persisted multi-turn conversation threads and follow-up replies.
 */
export function useLibraryConversations(ownerEmail, { onAuthError } = {}) {
  const [store, setStore] = useState({
    loadedFor: null,
    conversations: [],
    error: '',
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [replyError, setReplyError] = useState('');
  const onAuthErrorRef = useRef(onAuthError);

  useEffect(() => {
    onAuthErrorRef.current = onAuthError;
  }, [onAuthError]);

  const refreshConversations = useCallback(async () => {
    if (!ownerEmail) return [];

    setIsRefreshing(true);
    try {
      const items = await getConversations(ownerEmail);
      const normalized = (Array.isArray(items) ? items : []).map(normalizeThread).filter(Boolean);
      setStore({
        loadedFor: ownerEmail,
        conversations: normalized,
        error: '',
      });
      return normalized;
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      setStore((current) => ({
        loadedFor: ownerEmail,
        conversations: current.loadedFor === ownerEmail ? current.conversations : [],
        error: err?.message || 'Conversation history could not be loaded.',
      }));
      return [];
    } finally {
      setIsRefreshing(false);
    }
  }, [ownerEmail]);

  useEffect(() => {
    let active = true;
    if (!ownerEmail) return undefined;

    getConversations(ownerEmail)
      .then((items) => {
        if (!active) return;
        setStore({
          loadedFor: ownerEmail,
          conversations: (Array.isArray(items) ? items : []).map(normalizeThread).filter(Boolean),
          error: '',
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          onAuthErrorRef.current?.(err);
        }
        setStore({
          loadedFor: ownerEmail,
          conversations: [],
          error: err?.message || 'Conversation history could not be loaded.',
        });
      });

    return () => {
      active = false;
    };
  }, [ownerEmail]);

  const activeForUser = Boolean(ownerEmail && store.loadedFor === ownerEmail);
  const conversations = activeForUser ? store.conversations : [];
  const error = activeForUser ? store.error : '';
  const isLoading = Boolean(ownerEmail) && (!activeForUser || isRefreshing);

  const sendReply = useCallback(async (conversationId, questionText) => {
    const trimmed = String(questionText || '').trim();
    if (!conversationId || !trimmed || !ownerEmail) return null;

    setIsSendingReply(true);
    setReplyError('');
    try {
      const payload = await replyToConversation(conversationId, trimmed, ownerEmail);
      const updated = normalizeThread(payload?.conversation || payload);
      if (updated) {
        setStore((current) => {
          const exists = current.conversations.some(
            (item) => item.id === updated.id || item.threadId === updated.threadId,
          );
          const next = exists
            ? current.conversations.map(
              (item) => (item.id === updated.id || item.threadId === updated.threadId ? updated : item),
            )
            : [updated, ...current.conversations];
          return {
            ...current,
            loadedFor: ownerEmail,
            conversations: [...next].sort(
              (a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')),
            ),
          };
        });
      }
      return updated;
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      setReplyError(err?.message || 'Unable to continue this conversation right now.');
      throw err;
    } finally {
      setIsSendingReply(false);
    }
  }, [ownerEmail]);

  const clearReplyError = useCallback(() => {
    setReplyError('');
  }, []);

  return {
    conversations,
    isLoading,
    error,
    isSendingReply,
    replyError,
    refreshConversations,
    sendReply,
    clearReplyError,
  };
}
