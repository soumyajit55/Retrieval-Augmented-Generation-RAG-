import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteConversation as deleteConversationApi,
  getConversations,
  updateConversation as updateConversationApi,
} from '../lib/api';
import { parseDateSafe } from '../components/library/fileTypeHelpers';

const SIDEBAR_STORAGE_KEY = 'second_brain_chat_sidebar_collapsed';

function getInitialSidebarCollapsed() {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function normalizeChatThread(item) {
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

  return {
    ...item,
    id: threadId,
    threadId,
    pinned: Boolean(item.pinned),
    title: item.title || firstQuestion.slice(0, 68) || fileNames[0] || 'Untitled conversation',
    documentId: item.document_id || documentIds[0] || null,
    documentIds,
    fileNames,
    fileName: item.fileName || fileNames.join(', '),
    messages,
    firstQuestion,
    lastQuestion: lastTurn.question || firstQuestion,
    lastAnswer: lastTurn.answer || item.answer || '',
    citations: Array.isArray(lastTurn.citations) ? lastTurn.citations : (item.citations || []),
    createdAt: item.created_at || item.updated_at || null,
    updatedAt: item.updated_at || item.created_at || null,
  };
}

function getConversationDateBucket(value, pinned = false) {
  if (pinned) return 'Pinned';
  const date = parseDateSafe(value);
  if (!date) return 'Older';

  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const dayDiff = Math.round((startToday - startTarget) / (24 * 60 * 60 * 1000));

  if (dayDiff <= 0) return 'Today';
  if (dayDiff === 1) return 'Yesterday';
  if (dayDiff <= 7) return 'Previous 7 days';
  if (dayDiff <= 30) return 'Previous 30 days';
  return 'Older';
}

const BUCKET_ORDER = ['Pinned', 'Today', 'Yesterday', 'Previous 7 days', 'Previous 30 days', 'Older'];

/**
 * Manages conversation list fetching via TanStack Query, grouping, rename/pin/delete,
 * and persisted sidebar collapse state.
 */
export function useConversations(ownerEmail, { onAuthError } = {}) {
  const queryClient = useQueryClient();
  const [isSidebarCollapsed, setIsSidebarCollapsedState] = useState(getInitialSidebarCollapsed);
  const onAuthErrorRef = useRef(onAuthError);

  useEffect(() => {
    onAuthErrorRef.current = onAuthError;
  }, [onAuthError]);

  const setIsSidebarCollapsed = useCallback((updater) => {
    setIsSidebarCollapsedState((current) => {
      const next = typeof updater === 'function' ? updater(current) : Boolean(updater);
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const queryKey = useMemo(() => ['conversations', ownerEmail || 'anonymous'], [ownerEmail]);

  const conversationsQuery = useQuery({
    queryKey,
    enabled: Boolean(ownerEmail),
    queryFn: async () => {
      try {
        const raw = await getConversations(ownerEmail);
        return (Array.isArray(raw) ? raw : []).map(normalizeChatThread).filter(Boolean);
      } catch (err) {
        if (err?.status === 401) {
          onAuthErrorRef.current?.(err);
        }
        throw err;
      }
    },
  });

  const conversations = useMemo(
    () => (ownerEmail ? (conversationsQuery.data || []) : []),
    [ownerEmail, conversationsQuery.data],
  );

  const upsertConversationInCache = useCallback((updatedRaw) => {
    const normalized = normalizeChatThread(updatedRaw);
    if (!normalized || !ownerEmail) return normalized;

    queryClient.setQueryData(queryKey, (current = []) => {
      const list = Array.isArray(current) ? current : [];
      const exists = list.some((c) => c.id === normalized.id || c.threadId === normalized.threadId);
      const next = exists
        ? list.map((c) => (c.id === normalized.id || c.threadId === normalized.threadId ? normalized : c))
        : [normalized, ...list];

      return [...next].sort((a, b) => {
        if (Boolean(b.pinned) !== Boolean(a.pinned)) {
          return b.pinned ? 1 : -1;
        }
        return String(b.updatedAt || b.createdAt || '').localeCompare(String(a.updatedAt || a.createdAt || ''));
      });
    });

    return normalized;
  }, [ownerEmail, queryClient, queryKey]);

  const renameMutation = useMutation({
    mutationFn: ({ conversationId, title }) => updateConversationApi(conversationId, { title }, ownerEmail),
    onSuccess: (payload) => {
      if (payload?.conversation) upsertConversationInCache(payload.conversation);
    },
    onError: (err) => {
      if (err?.status === 401) onAuthErrorRef.current?.(err);
    },
  });

  const pinMutation = useMutation({
    mutationFn: ({ conversationId, pinned }) => updateConversationApi(conversationId, { pinned }, ownerEmail),
    onSuccess: (payload) => {
      if (payload?.conversation) upsertConversationInCache(payload.conversation);
    },
    onError: (err) => {
      if (err?.status === 401) onAuthErrorRef.current?.(err);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (conversationId) => deleteConversationApi(conversationId, ownerEmail),
    onSuccess: (_payload, conversationId) => {
      queryClient.setQueryData(queryKey, (current = []) =>
        (Array.isArray(current) ? current : []).filter(
          (item) => item.id !== conversationId && item.threadId !== conversationId,
        ));
    },
    onError: (err) => {
      if (err?.status === 401) onAuthErrorRef.current?.(err);
    },
  });

  const groupedConversations = useMemo(() => {
    const groups = new Map(BUCKET_ORDER.map((label) => [label, []]));
    conversations.forEach((conv) => {
      const bucket = getConversationDateBucket(conv.updatedAt || conv.createdAt, conv.pinned);
      groups.get(bucket)?.push(conv);
    });
    return BUCKET_ORDER
      .map((label) => ({ label, items: groups.get(label) || [] }))
      .filter((group) => group.items.length > 0);
  }, [conversations]);

  return {
    conversations,
    groupedConversations,
    isLoading: Boolean(ownerEmail) && conversationsQuery.isLoading,
    error: conversationsQuery.error?.message || '',
    refetchConversations: conversationsQuery.refetch,
    upsertConversationInCache,
    renameConversation: (conversationId, title) => renameMutation.mutateAsync({ conversationId, title }),
    togglePinConversation: (conversationId, pinned) => pinMutation.mutateAsync({ conversationId, pinned }),
    deleteConversation: (conversationId) => deleteMutation.mutateAsync(conversationId),
    isUpdating: renameMutation.isPending || pinMutation.isPending,
    isDeletingConversation: deleteMutation.isPending,
    isSidebarCollapsed,
    setIsSidebarCollapsed,
  };
}
