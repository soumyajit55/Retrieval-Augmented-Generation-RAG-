export const FILE_TYPE_LABELS = {
  all: 'All types',
  pdf: 'PDF documents',
  docx: 'Word documents',
  img: 'Images',
  txt: 'Text files',
};

/**
 * Determine normalized file category ('pdf' | 'docx' | 'img' | 'txt' | 'other').
 */
export function getFileCategory(document) {
  const name = (document?.name || document?.title || '').toLowerCase();
  const contentType = (document?.content_type || '').toLowerCase();

  if (name.endsWith('.pdf') || contentType.includes('pdf')) return 'pdf';
  if (
    name.endsWith('.docx')
    || name.endsWith('.doc')
    || contentType.includes('wordprocessingml')
    || contentType.includes('msword')
  ) {
    return 'docx';
  }
  if (
    /\.(png|jpe?g|webp|gif|bmp|svg)$/i.test(name)
    || contentType.startsWith('image/')
  ) {
    return 'img';
  }
  if (name.endsWith('.txt') || name.endsWith('.md') || contentType.startsWith('text/')) {
    return 'txt';
  }
  return 'other';
}

export function getFileExtensionLabel(document) {
  const name = (document?.name || document?.title || '').trim();
  const match = name.match(/\.([a-z0-9]{1,8})$/i);
  if (match) return match[1].toUpperCase();

  const category = getFileCategory(document);
  if (category === 'pdf') return 'PDF';
  if (category === 'docx') return 'DOCX';
  if (category === 'img') return 'IMG';
  if (category === 'txt') return 'TXT';
  return 'FILE';
}

export function getFileTypeLongName(document) {
  const category = getFileCategory(document);
  if (category === 'pdf') return 'PDF Document';
  if (category === 'docx') return 'Word Document';
  if (category === 'img') return `${getFileExtensionLabel(document)} Image`;
  if (category === 'txt') return 'Text File';
  return 'Document';
}

export function getFileAccentColor(category) {
  if (category === 'pdf') return '#C98474';
  if (category === 'docx') return '#7FA3C4';
  if (category === 'img') return 'var(--sb-accent)';
  return 'var(--sb-on-surface-variant)';
}

export function formatBytes(bytes) {
  const numeric = Number(bytes);
  if (!Number.isFinite(numeric) || numeric <= 0) return '0 B';
  if (numeric < 1024) return `${numeric} B`;
  const kb = numeric / 1024;
  if (kb < 1024) return `${kb >= 100 ? Math.round(kb) : kb.toFixed(1).replace(/\.0$/, '')} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1).replace(/\.0$/, '')} MB`;
  return `${(mb / 1024).toFixed(1).replace(/\.0$/, '')} GB`;
}

/**
 * Parse ISO timestamps stored by FastAPI UTC clock or RFC3339 strings.
 */
export function parseDateSafe(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;

  let raw = String(value).trim();
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(raw)) {
    raw = `${raw}Z`;
  }
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function isWithinLastDays(value, days = 7) {
  const date = parseDateSafe(value);
  if (!date) return false;
  const diffMs = Date.now() - date.getTime();
  return diffMs >= 0 && diffMs <= days * 24 * 60 * 60 * 1000;
}

function getDayDifference(date) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfTarget = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((startOfToday - startOfTarget) / (24 * 60 * 60 * 1000));
}

export function formatUploadedDate(value) {
  const date = parseDateSafe(value);
  if (!date) return 'Recently';

  const dayDiff = getDayDifference(date);
  if (dayDiff === 0) return 'Today';
  if (dayDiff === 1) return 'Yesterday';

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatShortRelativeTime(value) {
  const date = parseDateSafe(value);
  if (!date) return 'Recently';

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));
  const dayDiff = getDayDifference(date);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (dayDiff === 0 && diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  if (dayDiff === 1) return 'Yesterday';
  if (dayDiff > 1 && dayDiff < 7) return `${dayDiff} days ago`;

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatCompactTimestamp(value) {
  const date = parseDateSafe(value);
  if (!date) return 'Recently';

  const diffMs = Date.now() - date.getTime();
  const diffMinutes = Math.max(0, Math.floor(diffMs / 60000));
  const dayDiff = getDayDifference(date);

  if (diffMinutes < 1) return 'Just now';
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (dayDiff === 0 && diffHours < 24) return `${diffHours}h ago`;
  if (dayDiff === 1) return 'Yesterday';
  if (dayDiff > 1 && dayDiff < 7) return `${dayDiff}d ago`;

  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function getActivityBucket(value) {
  const date = parseDateSafe(value);
  if (!date) return 'Earlier';

  const dayDiff = getDayDifference(date);
  if (dayDiff <= 0) return 'Today';
  if (dayDiff === 1) return 'Yesterday';
  if (dayDiff <= 7) return 'Previous 7 days';
  return 'Earlier';
}

export function getDocumentConversationCount(documentId, conversations = []) {
  if (!documentId) return 0;
  return conversations.filter((conversation) => {
    const ids = conversation.documentIds || [];
    return ids.includes(documentId) || conversation.documentId === documentId;
  }).length;
}

export function getSearchMatchSegments(text, query) {
  const content = String(text ?? '');
  const trimmedQuery = String(query ?? '').trim();
  if (!trimmedQuery) return [{ text: content, isMatch: false }];

  const escaped = trimmedQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = content.split(regex).filter((part) => part.length > 0);
  if (parts.length === 0) return [{ text: content, isMatch: false }];

  return parts.map((part) => ({
    text: part,
    isMatch: part.toLowerCase() === trimmedQuery.toLowerCase(),
  }));
}
