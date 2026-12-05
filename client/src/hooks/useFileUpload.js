import { useCallback, useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { storeDocumentWithProgress } from '../lib/api';

export const ALLOWED_EXTENSIONS = ['.pdf', '.docx', '.txt', '.png', '.jpg', '.jpeg'];
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

function getFileExt(filename) {
  const lower = String(filename || '').toLowerCase();
  const idx = lower.lastIndexOf('.');
  return idx >= 0 ? lower.slice(idx) : '';
}

function validateFile(file) {
  const ext = getFileExt(file.name);
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return 'Unsupported format';
  }
  if (!file.size || file.size <= 0) {
    return 'File is empty';
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return 'Exceeds 20 MB limit';
  }
  return '';
}

/**
 * Manages device document uploads (validation, 20 MB limit, XHR progress, retry)
 * as well as attaching existing documents from My Library without re-uploading.
 */
export function useFileUpload(ownerEmail, { onAuthError } = {}) {
  const queryClient = useQueryClient();
  const [attachments, setAttachments] = useState([]);
  const controllersRef = useRef(new Map());
  const onAuthErrorRef = useRef(onAuthError);

  useEffect(() => {
    onAuthErrorRef.current = onAuthError;
  }, [onAuthError]);

  const abortAllUploads = useCallback(() => {
    controllersRef.current.forEach((ctrl) => ctrl.abort());
    controllersRef.current.clear();
  }, []);

  useEffect(() => () => abortAllUploads(), [abortAllUploads]);

  const uploadSingleEntry = useCallback(async (localId, file) => {
    if (!ownerEmail || !file) return;

    const controller = new AbortController();
    controllersRef.current.set(localId, controller);

    try {
      const stored = await storeDocumentWithProgress(file, ownerEmail, {
        signal: controller.signal,
        onProgress: (pct) => {
          setAttachments((current) =>
            current.map((item) =>
              item.localId === localId
                ? {
                  ...item,
                  progress: pct,
                  status: pct >= 99 ? 'processing' : 'uploading',
                }
                : item));
        },
      });

      setAttachments((current) =>
        current.map((item) =>
          item.localId === localId
            ? {
              ...item,
              documentId: stored.id,
              name: stored.name || item.name,
              size: stored.size || item.size,
              content_type: stored.content_type || item.content_type,
              status: 'ready',
              progress: 100,
              error: '',
            }
            : item));

      queryClient.invalidateQueries({ queryKey: ['documents', ownerEmail] });
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      setAttachments((current) =>
        current.map((item) =>
          item.localId === localId
            ? {
              ...item,
              status: 'error',
              error: err?.message || 'Upload failed',
            }
            : item));
    } finally {
      controllersRef.current.delete(localId);
    }
  }, [ownerEmail, queryClient]);

  const addFiles = useCallback((fileList) => {
    const incoming = Array.from(fileList || []);
    if (incoming.length === 0) return;

    const itemsToUpload = [];

    setAttachments((current) => {
      const next = [...current];
      for (const file of incoming) {
        const duplicate = next.some(
          (existing) => existing.name === file.name && existing.size === file.size && existing.status !== 'error',
        );
        if (duplicate) continue;

        const localId = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const validationError = validateFile(file);
        if (validationError) {
          next.push({
            localId,
            file,
            name: file.name,
            size: file.size,
            content_type: file.type,
            status: 'error',
            progress: 0,
            error: validationError,
          });
        } else {
          next.push({
            localId,
            file,
            name: file.name,
            size: file.size,
            content_type: file.type,
            status: 'uploading',
            progress: 5,
            error: '',
          });
          itemsToUpload.push({ localId, file });
        }
      }
      return next;
    });

    itemsToUpload.forEach(({ localId, file }) => {
      uploadSingleEntry(localId, file);
    });
  }, [uploadSingleEntry]);

  const addExistingLibraryDocs = useCallback((docs = []) => {
    const list = Array.isArray(docs) ? docs : [docs];
    setAttachments((current) => {
      const next = [...current];
      for (const doc of list) {
        if (!doc?.id) continue;
        const alreadyAttached = next.some((item) => item.documentId === doc.id);
        if (alreadyAttached) continue;
        next.push({
          localId: `lib-${doc.id}`,
          documentId: doc.id,
          name: doc.name || doc.title || 'Library document',
          size: doc.size || 0,
          content_type: doc.content_type || '',
          status: 'ready',
          progress: 100,
          error: '',
          fromLibrary: true,
        });
      }
      return next;
    });
  }, []);

  const retryUpload = useCallback((localId) => {
    const target = attachments.find((item) => item.localId === localId && item.file);
    if (!target || validateFile(target.file)) return;

    setAttachments((current) =>
      current.map((item) =>
        item.localId === localId
          ? { ...item, status: 'uploading', progress: 5, error: '' }
          : item));
    uploadSingleEntry(localId, target.file);
  }, [attachments, uploadSingleEntry]);

  const removeAttachment = useCallback((localId) => {
    const ctrl = controllersRef.current.get(localId);
    if (ctrl) {
      ctrl.abort();
      controllersRef.current.delete(localId);
    }
    setAttachments((current) => current.filter((item) => item.localId !== localId));
  }, []);

  const clearAttachments = useCallback(() => {
    abortAllUploads();
    setAttachments([]);
  }, [abortAllUploads]);

  const isUploadingAny = attachments.some(
    (item) => item.status === 'uploading' || item.status === 'processing',
  );
  const readyDocumentIds = attachments
    .filter((item) => item.status === 'ready' && item.documentId)
    .map((item) => item.documentId);
  const hasUploadErrors = attachments.some((item) => item.status === 'error');

  return {
    attachments,
    readyDocumentIds,
    isUploadingAny,
    hasUploadErrors,
    addFiles,
    addExistingLibraryDocs,
    retryUpload,
    removeAttachment,
    clearAttachments,
  };
}
