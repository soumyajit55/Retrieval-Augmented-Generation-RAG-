import { useEffect, useMemo, useRef, useState } from 'react';
import { Dialog, Portal } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { Document as PdfDocument, Page as PdfPage, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import mammoth from 'mammoth';
import DOMPurify from 'dompurify';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileWarning,
  Loader2,
  X,
} from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import { formatBytes } from '../library/fileTypeHelpers';
import { FileTypeIcon, SearchHighlight } from '../library/FileTypeVisuals';

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url,
).toString();

function DocxReader({ arrayBuffer, sourceLabel, activeCitationNumber }) {
  const [state, setState] = useState({ bufferRef: null, html: '', error: '' });

  useEffect(() => {
    let active = true;
    if (!arrayBuffer) return undefined;

    mammoth
      .convertToHtml({ arrayBuffer: arrayBuffer.slice(0) })
      .then((result) => {
        if (!active) return;
        const cleanHtml = DOMPurify.sanitize(result.value || '');
        setState({ bufferRef: arrayBuffer, html: cleanHtml, error: '' });
      })
      .catch(() => {
        if (!active) return;
        setState({
          bufferRef: arrayBuffer,
          html: '',
          error: 'Could not render this DOCX file cleanly. Use Download to view it locally.',
        });
      });

    return () => {
      active = false;
    };
  }, [arrayBuffer]);

  const isResolved = state.bufferRef === arrayBuffer;

  if (!isResolved) {
    return (
      <div className="flex items-center gap-2 py-12 text-on-surface-variant">
        <Loader2 className="h-4 w-4 animate-spin text-accent" />
        <span className="font-body text-[14px]">Formatting document preview…</span>
      </div>
    );
  }

  if (state.error || !state.html.trim()) {
    return (
      <div className="rounded-[12px] border border-outline bg-surface-container p-8 text-center">
        <p className="font-body text-[14px] text-on-surface-variant">
          {state.error || 'This DOCX file appears to contain no extractable paragraphs.'}
        </p>
      </div>
    );
  }

  return (
    <article className="w-full max-w-3xl rounded-[12px] border border-outline bg-surface-container p-6 sm:p-10 shadow-xl flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-3">
        <span className="font-mono text-[11.5px] uppercase tracking-[0.06em] text-accent">
          DOCX Reader {activeCitationNumber ? `· Citation [${activeCitationNumber}]` : ''}
        </span>
        <span className="truncate font-mono text-[11.5px] text-on-surface-variant">
          {sourceLabel}
        </span>
      </div>
      <div
        className="sb-markdown max-w-none font-body text-[15.5px] leading-relaxed text-on-surface"
        dangerouslySetInnerHTML={{ __html: state.html }}
      />
    </article>
  );
}

/**
 * Lazy-loaded Universal Document Preview Modal matching Stitch Screens 06, 07, 08, and 15.
 * Supports PDF (react-pdf), DOCX (mammoth + DOMPurify), TXT, and Image zoomable preview.
 */
export default function DocumentPreviewModal({
  isOpen,
  previewTarget,
  viewerData,
  isLoading = false,
  error = '',
  onClose,
  onDownload,
  onSelectCitationIndex,
}) {
  const { modalTransition } = useChatAnimation();
  const [pdfPageCount, setPdfPageCount] = useState(0);
  const [pdfPage, setPdfPage] = useState(1);
  const [zoomMode, setZoomMode] = useState('fit'); // 'fit' | 'custom'
  const [zoomScale, setZoomScale] = useState(1);
  const [containerWidth, setContainerWidth] = useState(700);
  const viewportRef = useRef(null);

  const documentMeta = previewTarget?.document || null;
  const citations = useMemo(() => previewTarget?.citations || [], [previewTarget]);
  const activeCitationIdx = previewTarget?.activeCitationIndex ?? 0;
  const activeCitation = citations[activeCitationIdx] || null;
  const kind = viewerData?.kind || '';

  useEffect(() => {
    const el = viewportRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const updateWidth = () => {
      const next = Math.max(260, Math.floor(el.clientWidth - 48));
      setContainerWidth(next);
    };
    updateWidth();
    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isOpen, kind]);

  const handleClose = () => {
    setPdfPage(1);
    setPdfPageCount(0);
    setZoomMode('fit');
    setZoomScale(1);
    onClose?.();
  };

  const handleZoomOut = () => {
    setZoomMode('custom');
    setZoomScale((s) => Math.max(0.5, Number((s - 0.15).toFixed(2))));
  };

  const handleZoomIn = () => {
    setZoomMode('custom');
    setZoomScale((s) => Math.min(2.2, Number((s + 0.15).toFixed(2))));
  };

  const handleFitScreen = () => {
    setZoomMode('fit');
    setZoomScale(1);
  };

  const txtHighlightSnippet = useMemo(() => {
    const raw = (activeCitation?.text_snippet || activeCitation?.content || '').trim();
    if (!raw || !viewerData?.text) return '';
    // Match first meaningful sentence/phrase from citation chunk when exact full chunk matches
    if (viewerData.text.toLowerCase().includes(raw.toLowerCase())) return raw;
    const firstSentence = raw.split(/[.!?]/)[0]?.trim() || '';
    if (firstSentence.length >= 16 && viewerData.text.toLowerCase().includes(firstSentence.toLowerCase())) {
      return firstSentence;
    }
    return '';
  }, [activeCitation, viewerData]);

  const displayPercent = zoomMode === 'fit' ? 'Fit' : `${Math.round(zoomScale * 100)}%`;

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(details) => {
        if (!details.open) handleClose();
      }}
    >
      <Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[3px]" />
        <Dialog.Positioner className="fixed inset-0 z-50 flex items-center justify-center sm:p-5">
          <Dialog.Content
            asChild
            className="flex h-[100dvh] w-full flex-col overflow-hidden bg-surface-container-low shadow-2xl outline-none sm:h-[88dvh] sm:max-w-[1160px] sm:rounded-[16px] sm:border sm:border-outline"
          >
            <motion.div
              initial={modalTransition.initial}
              animate={modalTransition.animate}
              exit={modalTransition.exit}
              transition={modalTransition.transition}
            >
              {/* Modal Header */}
              <Dialog.Header className="flex flex-wrap items-center justify-between gap-2 border-b border-outline bg-surface-container px-4 py-3 sm:px-5 sm:py-3.5">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                  <button
                    type="button"
                    onClick={handleClose}
                    className="inline-flex items-center gap-1 font-label text-[12.5px] font-medium text-accent sm:hidden cursor-pointer"
                  >
                    ← Back
                  </button>
                  {documentMeta && (
                    <FileTypeIcon document={documentMeta} className="hidden h-5 w-5 shrink-0 sm:block" />
                  )}
                  <Dialog.Title className="truncate font-title text-[15.5px] font-medium text-on-surface sm:text-[16.5px]">
                    {documentMeta?.name || documentMeta?.title || 'Document preview'}
                  </Dialog.Title>
                  {documentMeta?.size ? (
                    <span className="hidden shrink-0 font-mono text-[12px] text-on-surface-variant md:inline">
                      {formatBytes(documentMeta.size)}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  {/* PDF Page Navigation */}
                  {kind === 'pdf' && pdfPageCount > 0 && (
                    <div className="hidden sm:inline-flex items-center gap-1 rounded-[8px] border border-outline bg-surface-container-low px-2 py-1 font-mono text-[12px] text-on-surface-variant">
                      <button
                        type="button"
                        disabled={pdfPage <= 1}
                        onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                        aria-label="Previous page"
                        className="px-1 hover:text-on-surface disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="tabular-nums">
                        Page {pdfPage} of {pdfPageCount}
                      </span>
                      <button
                        type="button"
                        disabled={pdfPage >= pdfPageCount}
                        onClick={() => setPdfPage((p) => Math.min(pdfPageCount, p + 1))}
                        aria-label="Next page"
                        className="px-1 hover:text-on-surface disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Zoom Controls (PDF & Images) */}
                  {(kind === 'pdf' || kind === 'img') && (
                    <div className="hidden md:inline-flex items-center gap-1 rounded-[8px] border border-outline bg-surface-container-low px-2 py-1 font-mono text-[12px] text-on-surface-variant">
                      <button
                        type="button"
                        onClick={handleZoomOut}
                        aria-label="Zoom out"
                        className="px-1.5 hover:text-on-surface cursor-pointer"
                      >
                        −
                      </button>
                      <span className="min-w-[40px] text-center">{displayPercent}</span>
                      <button
                        type="button"
                        onClick={handleZoomIn}
                        aria-label="Zoom in"
                        className="px-1.5 hover:text-on-surface cursor-pointer"
                      >
                        +
                      </button>
                      <span className="mx-1 text-outline">|</span>
                      <button
                        type="button"
                        onClick={handleFitScreen}
                        className="px-1 hover:text-on-surface cursor-pointer"
                      >
                        {kind === 'pdf' ? 'Fit width' : 'Fit screen'}
                      </button>
                    </div>
                  )}

                  {documentMeta && (
                    <button
                      type="button"
                      onClick={() => onDownload?.(documentMeta)}
                      aria-label="Download file"
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-outline bg-surface-container-low px-3 py-1.5 font-label text-[12.5px] font-medium text-on-surface hover:bg-surface-container-high cursor-pointer"
                    >
                      <Download className="h-4 w-4" />
                      <span className="hidden sm:inline">Download</span>
                    </button>
                  )}

                  <Dialog.CloseTrigger asChild>
                    <button
                      type="button"
                      aria-label="Close preview"
                      className="hidden h-9 w-9 items-center justify-center rounded-[8px] border border-outline bg-surface-container-low text-on-surface-variant hover:text-on-surface sm:inline-flex cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </Dialog.CloseTrigger>
                </div>
              </Dialog.Header>

              {/* Main Viewer + Citation Sidebar */}
              <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
                {/* Document Surface */}
                <div
                  ref={viewportRef}
                  className="flex min-h-0 flex-1 flex-col items-center overflow-auto bg-surface p-4 sm:p-8"
                >
                  {isLoading ? (
                    <div className="flex flex-1 flex-col items-center justify-center gap-3 text-on-surface-variant">
                      <Loader2 className="h-6 w-6 animate-spin text-accent" />
                      <span className="font-body text-[14px]">Loading document preview…</span>
                    </div>
                  ) : error ? (
                    <div className="my-auto flex max-w-md flex-col items-center gap-3 rounded-[14px] border border-outline bg-surface-container p-8 text-center">
                      <FileWarning className="h-6 w-6 text-[#F2B8B5]" />
                      <p className="font-body text-[14px] text-on-surface-variant">{error}</p>
                      {documentMeta && (
                        <button
                          type="button"
                          onClick={() => onDownload?.(documentMeta)}
                          className="inline-flex items-center gap-2 rounded-[8px] bg-primary px-4 py-2 font-label text-[13px] font-medium text-on-primary cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download original file</span>
                        </button>
                      )}
                    </div>
                  ) : viewerData?.kind === 'pdf' && viewerData?.objectUrl ? (
                    <div className="flex flex-col items-center gap-4">
                      {/* Mobile PDF page controls */}
                      {pdfPageCount > 1 && (
                        <div className="inline-flex items-center gap-2 rounded-[8px] border border-outline bg-surface-container px-3 py-1.5 font-mono text-[12px] text-on-surface-variant sm:hidden">
                          <button
                            type="button"
                            disabled={pdfPage <= 1}
                            onClick={() => setPdfPage((p) => Math.max(1, p - 1))}
                            className="px-1 disabled:opacity-40 cursor-pointer"
                          >
                            ‹ Prev
                          </button>
                          <span>
                            {pdfPage} / {pdfPageCount}
                          </span>
                          <button
                            type="button"
                            disabled={pdfPage >= pdfPageCount}
                            onClick={() => setPdfPage((p) => Math.min(pdfPageCount, p + 1))}
                            className="px-1 disabled:opacity-40 cursor-pointer"
                          >
                            Next ›
                          </button>
                        </div>
                      )}

                      <div className="overflow-hidden rounded-[8px] border border-outline bg-white shadow-2xl">
                        <PdfDocument
                          file={viewerData.objectUrl}
                          onLoadSuccess={({ numPages }) => {
                            setPdfPageCount(numPages || 0);
                            setPdfPage(1);
                          }}
                          loading={
                            <div className="flex h-64 w-72 items-center justify-center bg-surface-container text-on-surface-variant">
                              <Loader2 className="h-5 w-5 animate-spin text-accent" />
                            </div>
                          }
                          error={
                            <div className="p-8 text-center bg-surface-container text-on-surface-variant">
                              Unable to render PDF pages cleanly. Try downloading the file instead.
                            </div>
                          }
                        >
                          <PdfPage
                            pageNumber={pdfPage}
                            width={zoomMode === 'fit' ? Math.min(containerWidth, 820) : undefined}
                            scale={zoomMode === 'fit' ? 1 : zoomScale}
                          />
                        </PdfDocument>
                      </div>
                    </div>
                  ) : viewerData?.kind === 'docx' && viewerData?.arrayBuffer ? (
                    <DocxReader
                      arrayBuffer={viewerData.arrayBuffer}
                      sourceLabel={documentMeta?.name || 'Document'}
                      activeCitationNumber={activeCitation?.ref_number || (activeCitation ? activeCitationIdx + 1 : null)}
                    />
                  ) : viewerData?.kind === 'txt' ? (
                    <article className="w-full max-w-3xl rounded-[12px] border border-outline bg-surface-container p-5 sm:p-8 flex flex-col gap-3">
                      <div className="flex items-center justify-between border-b border-outline-variant pb-2.5 font-mono text-[11.5px] text-on-surface-variant">
                        <span>TXT Preview · {documentMeta?.name}</span>
                        <span>UTF-8</span>
                      </div>
                      <pre className="whitespace-pre-wrap font-mono text-[13px] leading-[1.65] text-on-surface-variant">
                        <SearchHighlight text={viewerData.text || ''} query={txtHighlightSnippet} />
                      </pre>
                    </article>
                  ) : viewerData?.kind === 'img' && viewerData?.objectUrl ? (
                    <div className="flex flex-1 items-center justify-center w-full">
                      <div className="overflow-auto rounded-[12px] border border-outline bg-surface-container p-4 max-h-full">
                        <img
                          src={viewerData.objectUrl}
                          alt={documentMeta?.name || 'Image preview'}
                          style={
                            zoomMode === 'fit'
                              ? { maxHeight: '68dvh', maxWidth: '100%', objectFit: 'contain' }
                              : { width: `${Math.round(zoomScale * 560)}px`, maxWidth: 'none' }
                          }
                          className="mx-auto rounded-[6px]"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="my-auto flex max-w-md flex-col items-center gap-3 rounded-[14px] border border-outline bg-surface-container p-8 text-center">
                      <p className="font-body text-[14px] text-on-surface-variant">
                        {viewerData?.message || 'Inline preview is unavailable for this file format.'}
                      </p>
                      {documentMeta && (
                        <button
                          type="button"
                          onClick={() => onDownload?.(documentMeta)}
                          className="inline-flex items-center gap-2 rounded-[8px] bg-primary px-4 py-2 font-label text-[13px] font-medium text-on-primary cursor-pointer"
                        >
                          <Download className="h-4 w-4" />
                          <span>Download file</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Right Source Citation Panel (shown when thread citations exist) */}
                {citations.length > 0 && activeCitation && (
                  <aside
                    aria-label="Source citation details"
                    className="flex w-full shrink-0 flex-col justify-between gap-4 border-t border-outline bg-surface-container-low p-4 sm:p-5 lg:w-80 lg:border-t-0 lg:border-l"
                  >
                    <div className="flex flex-col gap-4 overflow-y-auto">
                      <div className="flex items-center justify-between">
                        <span className="rounded-[4px] bg-accent-container px-2 py-0.5 font-mono text-[12px] text-accent">
                          Citation [{activeCitation.ref_number || activeCitationIdx + 1}]
                        </span>
                        <span className="font-mono text-[12px] text-on-surface-variant">
                          {activeCitationIdx + 1} of {citations.length}
                        </span>
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="font-label text-[11px] uppercase tracking-[0.07em] text-on-surface-variant">
                          Source document
                        </span>
                        <span className="break-words font-title text-[15px] font-medium text-on-surface">
                          {activeCitation.source_file || activeCitation.source || documentMeta?.name}
                        </span>
                      </div>

                      <div className="flex flex-col gap-2 rounded-[8px] border border-outline bg-surface p-3.5">
                        <span className="font-label text-[11px] uppercase tracking-[0.07em] text-on-surface-variant">
                          Cited excerpt
                        </span>
                        <p className="max-h-52 overflow-y-auto font-body text-[13px] leading-relaxed text-on-surface">
                          “{activeCitation.text_snippet || activeCitation.content || activeCitation.snippet}”
                        </p>
                      </div>
                    </div>

                    {citations.length > 1 && (
                      <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-3">
                        <button
                          type="button"
                          disabled={activeCitationIdx <= 0}
                          onClick={() => onSelectCitationIndex?.(activeCitationIdx - 1)}
                          className="font-label text-[12.5px] font-medium text-on-surface-variant hover:text-accent disabled:opacity-40 cursor-pointer"
                        >
                          ← Previous
                        </button>
                        <button
                          type="button"
                          disabled={activeCitationIdx >= citations.length - 1}
                          onClick={() => onSelectCitationIndex?.(activeCitationIdx + 1)}
                          className="font-label text-[12.5px] font-medium text-accent hover:underline disabled:opacity-40 cursor-pointer"
                        >
                          Next citation [{citations[activeCitationIdx + 1]?.ref_number || activeCitationIdx + 2}] →
                        </button>
                      </div>
                    )}
                  </aside>
                )}
              </div>
            </motion.div>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
}
