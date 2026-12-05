import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  deleteStoredDocument,
  downloadDocumentBlob,
  getDocumentPreview,
  getStoredDocuments,
} from '../lib/api';

/**
 * Manages stored user documents, lazy previews/image blobs, downloads, and deletions.
 */
export function useLibraryDocuments(ownerEmail, { onAuthError } = {}) {
  const [store, setStore] = useState({
    loadedFor: null,
    documents: [],
    error: '',
    previewsById: {},
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [previewLoadingId, setPreviewLoadingId] = useState(null);
  const imageBlobUrlsRef = useRef({});
  const onAuthErrorRef = useRef(onAuthError);

  useEffect(() => {
    onAuthErrorRef.current = onAuthError;
  }, [onAuthError]);

  const revokeAllImageBlobs = useCallback(() => {
    Object.values(imageBlobUrlsRef.current).forEach((url) => {
      if (url) URL.revokeObjectURL(url);
    });
    imageBlobUrlsRef.current = {};
  }, []);

  useEffect(() => () => revokeAllImageBlobs(), [revokeAllImageBlobs]);

  const refreshDocuments = useCallback(async () => {
    if (!ownerEmail) {
      revokeAllImageBlobs();
      return [];
    }

    setIsRefreshing(true);
    try {
      const items = await getStoredDocuments(ownerEmail);
      const list = Array.isArray(items) ? items : [];
      setStore((current) => ({
        loadedFor: ownerEmail,
        documents: list,
        error: '',
        previewsById: current.loadedFor === ownerEmail ? current.previewsById : {},
      }));
      return list;
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      setStore((current) => ({
        loadedFor: ownerEmail,
        documents: current.loadedFor === ownerEmail ? current.documents : [],
        error: err?.message || 'The document library could not be loaded.',
        previewsById: current.loadedFor === ownerEmail ? current.previewsById : {},
      }));
      return [];
    } finally {
      setIsRefreshing(false);
    }
  }, [ownerEmail, revokeAllImageBlobs]);

  useEffect(() => {
    let active = true;
    revokeAllImageBlobs();

    if (!ownerEmail) return undefined;

    getStoredDocuments(ownerEmail)
      .then((items) => {
        if (!active) return;
        setStore({
          loadedFor: ownerEmail,
          documents: Array.isArray(items) ? items : [],
          error: '',
          previewsById: {},
        });
      })
      .catch((err) => {
        if (!active) return;
        if (err?.status === 401) {
          onAuthErrorRef.current?.(err);
        }
        setStore({
          loadedFor: ownerEmail,
          documents: [],
          error: err?.message || 'The document library could not be loaded.',
          previewsById: {},
        });
      });

    return () => {
      active = false;
    };
  }, [ownerEmail, revokeAllImageBlobs]);

  const activeForUser = Boolean(ownerEmail && store.loadedFor === ownerEmail);
  const documents = activeForUser ? store.documents : [];
  const previewsById = useMemo(
    () => (activeForUser ? store.previewsById : {}),
    [activeForUser, store.previewsById],
  );
  const error = activeForUser ? store.error : '';
  const isLoading = Boolean(ownerEmail) && (!activeForUser || isRefreshing);

  const loadPreview = useCallback(async (document) => {
    const docId = document?.id;
    if (!docId || !ownerEmail) return null;

    if (
      activeForUser
      && previewsById[docId]
      && (previewsById[docId].kind !== 'image' || previewsById[docId].imageUrl)
    ) {
      return previewsById[docId];
    }

    setPreviewLoadingId(docId);
    try {
      const preview = await getDocumentPreview(docId, ownerEmail);
      let enrichedPreview = { ...preview };

      if (preview.kind === 'image') {
        try {
          const blob = await downloadDocumentBlob(docId, ownerEmail);
          const previousUrl = imageBlobUrlsRef.current[docId];
          if (previousUrl) URL.revokeObjectURL(previousUrl);
          const objectUrl = URL.createObjectURL(blob);
          imageBlobUrlsRef.current[docId] = objectUrl;
          enrichedPreview = { ...preview, imageUrl: objectUrl };
        } catch {
          enrichedPreview = {
            ...preview,
            kind: 'unavailable',
            message: 'Image preview could not be loaded right now.',
          };
        }
      }

      setStore((current) => ({
        ...current,
        loadedFor: ownerEmail,
        previewsById: { ...current.previewsById, [docId]: enrichedPreview },
      }));
      return enrichedPreview;
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      const fallback = {
        status: false,
        kind: 'unavailable',
        label: 'Preview unavailable',
        message: err?.message || 'Could not load a preview for this document.',
      };
      setStore((current) => ({
        ...current,
        loadedFor: ownerEmail,
        previewsById: { ...current.previewsById, [docId]: fallback },
      }));
      return fallback;
    } finally {
      setPreviewLoadingId((current) => (current === docId ? null : current));
    }
  }, [ownerEmail, activeForUser, previewsById]);

  const downloadDocument = useCallback(async (document) => {
    const docId = document?.id;
    if (!docId || !ownerEmail) return;

    setDownloadingId(docId);
    try {
      const blob = await downloadDocumentBlob(docId, ownerEmail);
      const objectUrl = URL.createObjectURL(blob);
      const anchor = window.document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = document.name || document.title || 'document';
      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      throw err;
    } finally {
      setDownloadingId((current) => (current === docId ? null : current));
    }
  }, [ownerEmail]);

  const deleteDocument = useCallback(async (document) => {
    const docId = document?.id;
    if (!docId || !ownerEmail) return;

    setDeletingId(docId);
    try {
      await deleteStoredDocument(docId, ownerEmail);
      setStore((current) => {
        const nextPreviews = { ...current.previewsById };
        delete nextPreviews[docId];
        return {
          ...current,
          documents: current.documents.filter((item) => item.id !== docId),
          previewsById: nextPreviews,
        };
      });
      const cachedUrl = imageBlobUrlsRef.current[docId];
      if (cachedUrl) {
        URL.revokeObjectURL(cachedUrl);
        delete imageBlobUrlsRef.current[docId];
      }
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      throw err;
    } finally {
      setDeletingId((current) => (current === docId ? null : current));
    }
  }, [ownerEmail]);

  return {
    documents,
    isLoading,
    error,
    deletingId,
    downloadingId,
    previewsById,
    previewLoadingId,
    refreshDocuments,
    loadPreview,
    downloadDocument,
    deleteDocument,
  };
}
