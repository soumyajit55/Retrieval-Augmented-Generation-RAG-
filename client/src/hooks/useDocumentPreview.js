import { useCallback, useEffect, useRef, useState } from 'react';
import { downloadDocumentBlob, getDocumentPreview } from '../lib/api';
import { getFileCategory } from '../components/library/fileTypeHelpers';

/**
 * Manages the lazy-loaded universal Document Preview Modal state, blob/text retrieval,
 * active citation navigation, and clean ObjectURL revocation on unmount/close.
 */
export function useDocumentPreview(ownerEmail, { onAuthError } = {}) {
  const [previewTarget, setPreviewTarget] = useState(null); // { document, citations, activeCitationIndex }
  const [viewerData, setViewerData] = useState(null); // { kind, blob, arrayBuffer, objectUrl, text, excerpt, message }
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const objectUrlRef = useRef('');
  const onAuthErrorRef = useRef(onAuthError);

  useEffect(() => {
    onAuthErrorRef.current = onAuthError;
  }, [onAuthError]);

  const revokeObjectUrl = useCallback(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = '';
    }
  }, []);

  useEffect(() => () => revokeObjectUrl(), [revokeObjectUrl]);

  const closePreview = useCallback(() => {
    revokeObjectUrl();
    setPreviewTarget(null);
    setViewerData(null);
    setError('');
    setIsLoading(false);
  }, [revokeObjectUrl]);

  const openPreview = useCallback(async ({
    document,
    citations = [],
    activeCitationIndex = 0,
  }) => {
    if (!document?.id || !ownerEmail) return;

    revokeObjectUrl();
    setPreviewTarget({
      document,
      citations: Array.isArray(citations) ? citations : [],
      activeCitationIndex,
    });
    setViewerData(null);
    setError('');
    setIsLoading(true);

    const category = getFileCategory(document);

    try {
      const blob = await downloadDocumentBlob(document.id, ownerEmail);

      if (category === 'pdf' || category === 'img') {
        const objectUrl = URL.createObjectURL(blob);
        objectUrlRef.current = objectUrl;
        setViewerData({ kind: category, blob, objectUrl });
      } else if (category === 'docx') {
        const arrayBuffer = await blob.arrayBuffer();
        setViewerData({ kind: 'docx', blob, arrayBuffer });
      } else if (category === 'txt') {
        const text = await blob.text();
        setViewerData({ kind: 'txt', blob, text });
      } else {
        const fallbackPreview = await getDocumentPreview(document.id, ownerEmail).catch(() => null);
        setViewerData({
          kind: 'unsupported',
          blob,
          message: fallbackPreview?.message || 'Inline preview is unavailable for this format. You can download the original file.',
        });
      }
    } catch (err) {
      if (err?.status === 401) {
        onAuthErrorRef.current?.(err);
      }
      setError(err?.message || 'Unable to load this document preview.');
    } finally {
      setIsLoading(false);
    }
  }, [ownerEmail, revokeObjectUrl]);

  const setActiveCitationIndex = useCallback((index) => {
    setPreviewTarget((current) => (current ? { ...current, activeCitationIndex: index } : null));
  }, []);

  const downloadCurrentFile = useCallback(async (docOverride) => {
    const doc = docOverride || previewTarget?.document;
    if (!doc?.id || !ownerEmail) return;

    const blob = viewerData?.blob || (await downloadDocumentBlob(doc.id, ownerEmail));
    const url = URL.createObjectURL(blob);
    const anchor = window.document.createElement('a');
    anchor.href = url;
    anchor.download = doc.name || doc.title || 'document';
    window.document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, [previewTarget, viewerData, ownerEmail]);

  return {
    isOpen: Boolean(previewTarget),
    previewTarget,
    viewerData,
    isLoading,
    error,
    openPreview,
    closePreview,
    setActiveCitationIndex,
    downloadCurrentFile,
  };
}
