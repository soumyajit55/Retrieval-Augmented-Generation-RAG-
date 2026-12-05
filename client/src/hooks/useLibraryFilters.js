import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FILE_TYPE_LABELS,
  getActivityBucket,
  getFileCategory,
  isWithinLastDays,
  parseDateSafe,
} from '../components/library/fileTypeHelpers';

const VIEW_MODE_STORAGE_KEY = 'second_brain_library_view';
const PAGE_SIZE = 6;
const BUCKET_ORDER = ['Today', 'Yesterday', 'Previous 7 days', 'Earlier'];

function getInitialViewMode() {
  try {
    const saved = localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return saved === 'grid' ? 'grid' : 'list';
  } catch {
    return 'list';
  }
}

/**
 * Manages Library sidebar section, file-type filter, sorting, debounced search,
 * ⌘K shortcut, view mode toggle, and pagination.
 */
export function useLibraryFilters({ documents = [], conversations = [] }) {
  const [section, setSection] = useState('all'); // 'all' | 'conversations' | 'recent'
  const [fileTypeFilter, setFileTypeFilter] = useState('all'); // 'all' | 'pdf' | 'docx' | 'img' | 'txt'
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'az' | 'za' | 'size'
  const [viewMode, setViewModeState] = useState(getInitialViewMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery);
      setVisibleCount(PAGE_SIZE);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const setViewMode = useCallback((mode) => {
    const normalized = mode === 'grid' ? 'grid' : 'list';
    setViewModeState(normalized);
    try {
      localStorage.setItem(VIEW_MODE_STORAGE_KEY, normalized);
    } catch {
      // ignore storage quota failures
    }
  }, []);

  const selectSection = useCallback((nextSection) => {
    setSection(nextSection);
    if (nextSection !== 'all') {
      setFileTypeFilter('all');
    }
    setVisibleCount(PAGE_SIZE);
  }, []);

  const selectFileTypeFilter = useCallback((nextType) => {
    setSection('all');
    setFileTypeFilter(nextType);
    setVisibleCount(PAGE_SIZE);
  }, []);

  const resetFilters = useCallback(() => {
    setSection('all');
    setFileTypeFilter('all');
    setSortBy('newest');
    setSearchQuery('');
    setDebouncedQuery('');
    setVisibleCount(PAGE_SIZE);
  }, []);

  const loadMore = useCallback(() => {
    setVisibleCount((current) => current + PAGE_SIZE);
  }, []);

  const counts = useMemo(() => {
    const result = {
      all: documents.length,
      conversations: conversations.length,
      recent: 0,
      pdf: 0,
      docx: 0,
      img: 0,
      txt: 0,
    };

    documents.forEach((doc) => {
      if (isWithinLastDays(doc.created_at, 7)) {
        result.recent += 1;
      }
      const category = getFileCategory(doc);
      if (category in result) {
        result[category] += 1;
      }
    });

    return result;
  }, [documents, conversations.length]);

  const normalizedQuery = debouncedQuery.trim().toLowerCase();
  const isSearchActive = normalizedQuery.length > 0;
  const hasActiveFilters = (
    section === 'recent'
    || fileTypeFilter !== 'all'
    || isSearchActive
  );

  const filteredDocuments = useMemo(() => {
    const filtered = documents.filter((doc) => {
      if (section === 'recent' && !isWithinLastDays(doc.created_at, 7)) {
        return false;
      }
      if (fileTypeFilter !== 'all' && getFileCategory(doc) !== fileTypeFilter) {
        return false;
      }
      if (normalizedQuery) {
        const name = (doc.name || doc.title || '').toLowerCase();
        const type = getFileCategory(doc);
        if (!name.includes(normalizedQuery) && !type.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'az') {
        return (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' });
      }
      if (sortBy === 'za') {
        return (b.name || '').localeCompare(a.name || '', undefined, { sensitivity: 'base' });
      }
      if (sortBy === 'size') {
        return Number(b.size || 0) - Number(a.size || 0);
      }

      const timeA = parseDateSafe(a.created_at)?.getTime() || 0;
      const timeB = parseDateSafe(b.created_at)?.getTime() || 0;
      return sortBy === 'oldest' ? timeA - timeB : timeB - timeA;
    });
  }, [documents, section, fileTypeFilter, normalizedQuery, sortBy]);

  const visibleDocuments = useMemo(
    () => filteredDocuments.slice(0, visibleCount),
    [filteredDocuments, visibleCount],
  );

  const hasMoreDocuments = visibleDocuments.length < filteredDocuments.length;

  const filteredConversations = useMemo(() => {
    const activeDocIds = fileTypeFilter !== 'all' || section === 'recent'
      ? new Set(
        documents
          .filter((doc) => {
            if (section === 'recent' && !isWithinLastDays(doc.created_at, 7)) return false;
            if (fileTypeFilter !== 'all' && getFileCategory(doc) !== fileTypeFilter) return false;
            return true;
          })
          .map((doc) => doc.id),
      )
      : null;

    return conversations.filter((conv) => {
      if (activeDocIds && section !== 'conversations') {
        const matchesFileFilter = (conv.documentIds || []).some((id) => activeDocIds.has(id));
        if (!matchesFileFilter) return false;
      }

      if (normalizedQuery) {
        const haystack = [
          conv.title,
          conv.lastQuestion,
          conv.firstQuestion,
          conv.lastAnswer,
          conv.fileName,
          ...(conv.fileNames || []),
          ...(conv.messages || []).map((msg) => `${msg.question} ${msg.answer}`),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!haystack.includes(normalizedQuery)) {
          return false;
        }
      }
      return true;
    });
  }, [conversations, documents, fileTypeFilter, section, normalizedQuery]);

  const groupedConversations = useMemo(() => {
    const groups = new Map(BUCKET_ORDER.map((label) => [label, []]));
    filteredConversations.forEach((conv) => {
      const bucket = getActivityBucket(conv.updatedAt || conv.createdAt);
      groups.get(bucket)?.push(conv);
    });
    return BUCKET_ORDER
      .map((label) => ({ label, items: groups.get(label) || [] }))
      .filter((group) => group.items.length > 0);
  }, [filteredConversations]);

  const activeFilterChips = useMemo(() => {
    const chips = [];
    if (section === 'recent') {
      chips.push({
        key: 'section-recent',
        label: 'Time: Last 7 days',
        onRemove: () => selectSection('all'),
      });
    }
    if (fileTypeFilter !== 'all') {
      chips.push({
        key: `type-${fileTypeFilter}`,
        label: `Type: ${FILE_TYPE_LABELS[fileTypeFilter] || fileTypeFilter.toUpperCase()}`,
        onRemove: () => selectFileTypeFilter('all'),
      });
    }
    if (isSearchActive) {
      chips.push({
        key: 'search-query',
        label: `Query: “${debouncedQuery.trim()}”`,
        onRemove: () => {
          setSearchQuery('');
          setDebouncedQuery('');
        },
      });
    }
    return chips;
  }, [section, fileTypeFilter, isSearchActive, debouncedQuery, selectSection, selectFileTypeFilter]);

  return {
    section,
    fileTypeFilter,
    sortBy,
    viewMode,
    searchQuery,
    debouncedQuery: debouncedQuery.trim(),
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
  };
}
