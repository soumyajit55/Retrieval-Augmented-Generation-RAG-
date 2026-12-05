import { useEffect, useRef } from 'react';
import { Menu, Portal } from '@chakra-ui/react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import {
  ArrowUp,
  Library,
  Plus,
  Square,
  Upload,
} from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import AttachmentPreview from './AttachmentPreview';

/**
 * Expanding drag-and-drop message composer supporting device uploads, My Library picker,
 * auto-growing textarea, IME composition safety, Enter/Shift+Enter, and Stop generation.
 */
export default function ChatComposer({
  draft,
  onDraftChange,
  attachments = [],
  activeDocCount = 0,
  isUploadingAny = false,
  isGenerating = false,
  placeholder = 'Ask anything about your materials...',
  variant = 'active', // 'welcome' | 'active'
  focusTrigger = 0,
  onAddFiles,
  onOpenLibraryPicker,
  onRemoveAttachment,
  onRetryUpload,
  onSend,
  onStopGenerating,
}) {
  const { composerLayoutTransition, dropdownTransition } = useChatAnimation();
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 176)}px`;
  }, [draft]);

  useEffect(() => {
    if (focusTrigger > 0) {
      textareaRef.current?.focus();
    }
  }, [focusTrigger]);

  const { getRootProps, getInputProps, open: openFilePicker, isDragActive } = useDropzone({
    noClick: true,
    noKeyboard: true,
    multiple: true,
    disabled: isGenerating,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        onAddFiles?.(acceptedFiles);
      }
    },
  });

  const canSend = Boolean(
    !isGenerating
    && !isUploadingAny
    && draft.trim().length > 0,
  );

  const handleKeyDown = (event) => {
    if (event.nativeEvent?.isComposing || event.keyCode === 229) return;
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      if (canSend) {
        onSend?.();
      }
    }
  };

  const isWelcome = variant === 'welcome';

  return (
    <motion.div
      layoutId="chat-composer-shell"
      transition={composerLayoutTransition}
      {...getRootProps()}
      className={`relative w-full max-w-3xl rounded-[16px] border bg-surface-container shadow-2xl transition-colors duration-150 ${
        isDragActive
          ? 'border-accent ring-2 ring-accent/40'
          : 'border-outline focus-within:border-on-surface-variant/40'
      } ${isWelcome ? 'p-4' : 'p-3.5'}`}
    >
      <input {...getInputProps({ 'aria-label': 'Upload study documents' })} />

      {/* Drag-and-drop Overlay */}
      {isDragActive && (
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-1.5 rounded-[14px] bg-accent-container/85 backdrop-blur-[2px]">
          <Upload className="h-5 w-5 text-accent" />
          <span className="font-label text-[13.5px] font-medium text-on-surface">
            Drop PDF, DOCX, TXT, PNG or JPG files to attach
          </span>
        </div>
      )}

      {/* Attachment Chips */}
      {attachments.length > 0 && (
        <div className="mb-3">
          <AttachmentPreview
            attachments={attachments}
            onRemove={onRemoveAttachment}
            onRetryUpload={onRetryUpload}
          />
        </div>
      )}

      {/* Expanding Textarea */}
      <textarea
        ref={textareaRef}
        rows={isWelcome ? 2 : 1}
        value={draft}
        disabled={isGenerating}
        onChange={(event) => onDraftChange?.(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isGenerating ? 'Generating response...' : placeholder}
        aria-label={placeholder}
        className={`sb-plain-input max-h-44 w-full resize-none overflow-y-auto border-0 bg-transparent p-1 font-body text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-75 ${
          isWelcome ? 'text-[16px] sm:text-[17px]' : 'text-[15px]'
        }`}
      />

      {/* Footer Actions Row */}
      <div className="flex items-center justify-between gap-3 pt-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <Menu.Root positioning={{ placement: isWelcome ? 'bottom-start' : 'top-start', gutter: 8 }}>
            <Menu.Trigger asChild>
              <button
                type="button"
                disabled={isGenerating}
                aria-label="Attach study materials"
                title="Upload from device or choose from My Library (max 20 MB per file)"
                className={`inline-flex min-h-[36px] items-center gap-2 rounded-full border border-outline bg-surface-container-low font-label text-[12px] font-medium text-on-surface-variant transition-colors duration-120 hover:bg-surface-container-high hover:text-on-surface disabled:opacity-50 cursor-pointer ${
                  isWelcome ? 'px-3 py-1.5' : 'px-2.5 py-1.5 sm:px-3'
                }`}
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span className={isWelcome ? 'inline' : 'hidden sm:inline'}>Attach files</span>
              </button>
            </Menu.Trigger>
            <Portal>
              <Menu.Positioner className="z-50">
                <Menu.Content
                  asChild
                  className="w-64 rounded-[12px] border border-outline bg-surface-container p-1.5 shadow-2xl outline-none"
                >
                  <motion.div
                    initial={dropdownTransition.initial}
                    animate={dropdownTransition.animate}
                    exit={dropdownTransition.exit}
                    transition={dropdownTransition.transition}
                  >
                    <Menu.Item
                      value="upload-device"
                      onClick={openFilePicker}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 font-body text-[13px] text-on-surface hover:bg-surface-container-high cursor-pointer outline-none"
                    >
                      <Upload className="h-4 w-4 text-accent" />
                      <span>Upload from device</span>
                    </Menu.Item>
                    <Menu.Item
                      value="pick-library"
                      onClick={() => onOpenLibraryPicker?.()}
                      className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 font-body text-[13px] text-on-surface hover:bg-surface-container-high cursor-pointer outline-none"
                    >
                      <Library className="h-4 w-4 text-on-surface-variant" />
                      <span>Choose from My Library</span>
                    </Menu.Item>
                    <div className="mt-1 border-t border-outline-variant px-3 pt-1.5 pb-1">
                      <span className="font-mono text-[11px] text-on-surface-variant">
                        PDF, DOCX, TXT, PNG, JPG · 20 MB max
                      </span>
                    </div>
                  </motion.div>
                </Menu.Content>
              </Menu.Positioner>
            </Portal>
          </Menu.Root>

          {isWelcome ? (
            <span className="hidden font-mono text-[11.5px] text-on-surface-variant sm:inline">
              PDF, DOCX, TXT, PNG, JPG · Max 20 MB
            </span>
          ) : activeDocCount > 0 ? (
            <span className="truncate font-mono text-[11.5px] text-on-surface-variant">
              {activeDocCount} attached {activeDocCount === 1 ? 'source' : 'sources'} active
            </span>
          ) : null}
        </div>

        {/* Send OR Stop Generation Button */}
        {isGenerating ? (
          <button
            type="button"
            onClick={onStopGenerating}
            aria-label="Stop generation"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-2 rounded-full border border-outline bg-surface-container-high px-3.5 py-1.5 font-label text-[12px] font-medium text-on-surface transition-colors duration-120 hover:border-accent cursor-pointer"
          >
            <Square className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
            <span>Stop</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={!canSend}
            onClick={() => onSend?.()}
            aria-label={isUploadingAny ? 'Waiting for upload to finish' : 'Send message'}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-120 active:scale-95 ${
              canSend
                ? 'bg-accent text-on-accent hover:bg-on-accent-container cursor-pointer'
                : 'bg-surface-container-high text-on-surface-variant opacity-60 cursor-not-allowed'
            }`}
          >
            <ArrowUp className="h-4 w-4" strokeWidth={2} />
          </button>
        )}
      </div>
    </motion.div>
  );
}
