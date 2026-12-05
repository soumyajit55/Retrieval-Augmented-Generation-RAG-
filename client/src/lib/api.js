const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
const STORAGE_KEY = 'second_brain_user';

function getStoredToken() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return '';
    const parsed = JSON.parse(raw);
    return parsed?.token || '';
  } catch {
    return '';
  }
}

function getAuthHeaders(extraHeaders = {}) {
  const token = getStoredToken();
  return token
    ? { ...extraHeaders, Authorization: `Bearer ${token}` }
    : { ...extraHeaders };
}

async function parseResponse(response, fallbackMessage) {
  let payload;
  try {
    payload = await response.json();
  } catch {
    const error = new Error('The backend returned an invalid response.');
    error.status = response.status;
    throw error;
  }

  if (!response.ok) {
    const detail = typeof payload.detail === 'string' ? payload.detail : fallbackMessage;
    const error = new Error(detail);
    error.status = response.status;
    throw error;
  }

  if (payload && payload.status === false) {
    const error = new Error(payload.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function registerUser(name, email, password) {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });

  return parseResponse(response, 'Registration failed.');
}

export async function loginUser(email, password) {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  return parseResponse(response, 'Login failed.');
}

export async function getStoredDocuments(ownerEmail) {
  const query = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
  const response = await fetch(`${API_BASE_URL}/documents${query}`, {
    headers: getAuthHeaders(),
  });
  return parseResponse(response, 'The document library could not be loaded.');
}

export async function getConversations(ownerEmail) {
  const query = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
  const response = await fetch(`${API_BASE_URL}/conversations${query}`, {
    headers: getAuthHeaders(),
  });
  return parseResponse(response, 'Conversation history could not be loaded.');
}

export async function replyToConversation(conversationId, question, ownerEmail) {
  const response = await fetch(`${API_BASE_URL}/conversations/${encodeURIComponent(conversationId)}/reply`, {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      question,
      ...(ownerEmail ? { owner_email: ownerEmail } : {}),
    }),
  });

  return parseResponse(response, 'Unable to continue this conversation right now.');
}

export async function getDocumentPreview(documentId, ownerEmail) {
  const query = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
  const response = await fetch(`${API_BASE_URL}/documents/${encodeURIComponent(documentId)}/preview${query}`, {
    headers: getAuthHeaders(),
  });
  return parseResponse(response, 'Document preview could not be loaded.');
}

export async function downloadDocumentBlob(documentId, ownerEmail) {
  const query = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
  const response = await fetch(`${API_BASE_URL}/documents/${encodeURIComponent(documentId)}/download${query}`, {
    headers: getAuthHeaders(),
  });
  if (!response.ok) {
    let message = 'Unable to download this document.';
    try {
      const payload = await response.json();
      if (typeof payload.detail === 'string') message = payload.detail;
    } catch {
      // ignore non-JSON error payload
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return response.blob();
}

export async function deleteStoredDocument(documentId, ownerEmail) {
  const query = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
  const response = await fetch(
    `${API_BASE_URL}/documents/${encodeURIComponent(documentId)}${query}`,
    {
      method: 'DELETE',
      headers: getAuthHeaders(),
    },
  );

  return parseResponse(response, 'The stored document could not be deleted.');
}

export async function updateConversation(conversationId, updates, ownerEmail) {
  const response = await fetch(`${API_BASE_URL}/conversations/${encodeURIComponent(conversationId)}`, {
    method: 'PATCH',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      ...updates,
      ...(ownerEmail ? { owner_email: ownerEmail } : {}),
    }),
  });

  return parseResponse(response, 'Unable to update conversation.');
}

export async function deleteConversation(conversationId, ownerEmail) {
  const query = ownerEmail ? `?owner_email=${encodeURIComponent(ownerEmail)}` : '';
  const response = await fetch(`${API_BASE_URL}/conversations/${encodeURIComponent(conversationId)}${query}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  return parseResponse(response, 'Unable to delete conversation.');
}

/**
 * Upload a single document while reporting real XHR upload progress (0..100).
 */
export function storeDocumentWithProgress(file, ownerEmail, { onProgress, signal } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const formData = new FormData();
    formData.append('file', file);
    if (ownerEmail) formData.append('owner_email', ownerEmail);

    const handleAbort = () => xhr.abort();
    if (signal) {
      if (signal.aborted) {
        reject(new DOMException('Upload aborted.', 'AbortError'));
        return;
      }
      signal.addEventListener('abort', handleAbort, { once: true });
    }

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && typeof onProgress === 'function') {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        onProgress(pct);
      }
    });

    xhr.addEventListener('load', () => {
      if (signal) signal.removeEventListener('abort', handleAbort);
      let payload;
      try {
        payload = JSON.parse(xhr.responseText);
      } catch {
        payload = null;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        if (typeof onProgress === 'function') onProgress(100);
        resolve(payload);
        return;
      }

      const detail = typeof payload?.detail === 'string'
        ? payload.detail
        : (payload?.message || 'The document could not be stored.');
      const error = new Error(detail);
      error.status = xhr.status;
      reject(error);
    });

    xhr.addEventListener('error', () => {
      if (signal) signal.removeEventListener('abort', handleAbort);
      reject(new Error('Network error while uploading document.'));
    });

    xhr.addEventListener('abort', () => {
      if (signal) signal.removeEventListener('abort', handleAbort);
      reject(new DOMException('Upload cancelled.', 'AbortError'));
    });

    xhr.open('POST', `${API_BASE_URL}/documents`);
    const token = getStoredToken();
    if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    xhr.send(formData);
  });
}

export async function askChatJson({ question, conversationId, documentIds = [], ownerEmail, signal }) {
  const response = await fetch(`${API_BASE_URL}/chat/ask`, {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({
      question,
      ...(conversationId ? { conversation_id: conversationId } : {}),
      document_ids: documentIds,
      ...(ownerEmail ? { owner_email: ownerEmail } : {}),
    }),
    signal,
  });

  return parseResponse(response, 'Could not generate a response.');
}

/**
 * Consume Server-Sent Events from POST /chat/ask/stream cleanly with abort support.
 */
export async function askChatStream({
  question,
  conversationId,
  documentIds = [],
  ownerEmail,
  signal,
  onStatus,
  onMeta,
  onDelta,
  onDone,
}) {
  const response = await fetch(`${API_BASE_URL}/chat/ask/stream`, {
    method: 'POST',
    headers: getAuthHeaders({
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    }),
    body: JSON.stringify({
      question,
      ...(conversationId ? { conversation_id: conversationId } : {}),
      document_ids: documentIds,
      ...(ownerEmail ? { owner_email: ownerEmail } : {}),
    }),
    signal,
  });

  if (!response.ok) {
    return parseResponse(response, 'Could not generate a response.');
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/event-stream') || !response.body) {
    const payload = await parseResponse(response, 'Could not generate a response.');
    onMeta?.({
      conversation_id: payload.conversation?.id,
      citations: payload.citations || payload.turn?.citations || [],
    });
    if (payload.answer) onDelta?.(payload.answer);
    onDone?.(payload);
    return payload;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalPayload = null;

  const processEventBlock = (block) => {
    const lines = block.split('\n');
    let eventName = 'message';
    const dataLines = [];

    for (const rawLine of lines) {
      const line = rawLine.replace(/\r$/, '');
      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trimStart());
      }
    }

    if (dataLines.length === 0) return;
    const rawJson = dataLines.join('\n');
    let parsed;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      return;
    }

    if (eventName === 'status') {
      onStatus?.(parsed);
    } else if (eventName === 'meta') {
      onMeta?.(parsed);
    } else if (eventName === 'delta') {
      onDelta?.(parsed.text || '');
    } else if (eventName === 'done') {
      finalPayload = parsed;
      onDone?.(parsed);
    } else if (eventName === 'error') {
      const err = new Error(parsed.message || 'Could not generate a response.');
      throw err;
    }
  };

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let boundaryIndex = buffer.indexOf('\n\n');
    while (boundaryIndex !== -1) {
      const rawBlock = buffer.slice(0, boundaryIndex);
      buffer = buffer.slice(boundaryIndex + 2);
      if (rawBlock.trim()) {
        processEventBlock(rawBlock);
      }
      boundaryIndex = buffer.indexOf('\n\n');
    }
  }

  if (buffer.trim()) {
    processEventBlock(buffer);
  }

  return finalPayload;
}