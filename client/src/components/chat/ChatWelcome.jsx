import { motion } from 'framer-motion';
import { Menu } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import BrandMark from '../BrandMark';
import ChatComposer from './ChatComposer';
import SuggestedPrompts from './SuggestedPrompts';

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function getFirstName(user) {
  const rawName = (user?.name || '').trim();
  if (rawName) return rawName.split(/\s+/)[0];
  const emailName = (user?.email || '').split('@')[0];
  return emailName ? emailName.charAt(0).toUpperCase() + emailName.slice(1) : 'there';
}

/**
 * Editorial new-chat welcome screen matching Stitch Screen 01.
 */
export default function ChatWelcome({
  user,
  draft,
  onDraftChange,
  attachments = [],
  isUploadingAny = false,
  isGenerating = false,
  focusTrigger = 0,
  onRequestFocus,
  onOpenMobileSidebar,
  onAddFiles,
  onOpenLibraryPicker,
  onRemoveAttachment,
  onRetryUpload,
  onSend,
  onStopGenerating,
}) {
  const { welcomeStagger } = useChatAnimation();
  const greetingPrefix = getGreetingPrefix();
  const firstName = getFirstName(user);

  const handleSelectPrompt = (promptText) => {
    onDraftChange?.(promptText);
    onRequestFocus?.();
  };

  return (
    <div className="flex flex-1 flex-col">
      {/* Compact mobile drawer bar in Welcome view */}
      <div className="flex items-center justify-between px-4 pt-3 md:hidden">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open chat history"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-outline bg-surface-container-low text-on-surface hover:bg-surface-container cursor-pointer"
        >
          <Menu className="h-4 w-4" />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="flex w-full max-w-3xl flex-col items-center gap-8">
          {/* Brand Icon + Personalised Greeting */}
          <motion.div
            initial={welcomeStagger(0).initial}
            animate={welcomeStagger(0).animate}
            transition={welcomeStagger(0).transition}
            className="flex flex-col items-center gap-4 text-center"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-outline bg-surface-container">
              <BrandMark className="h-5 w-5 text-accent" />
            </div>

            <div className="flex flex-col gap-2">
              <h1 className="font-headline text-[30px] leading-[1.15] tracking-[-0.02em] font-medium text-on-surface sm:text-[38px]">
                {greetingPrefix}, {firstName}.
                <br />
                <span className="font-editorial italic font-normal text-accent">
                  What are we exploring today?
                </span>
              </h1>
              <p className="font-body text-[14.5px] text-on-surface-variant sm:text-[15px]">
                {attachments.length > 0
                  ? `${attachments.length} study ${attachments.length === 1 ? 'material' : 'materials'} attached to this conversation.`
                  : 'Add your study materials and ask questions in your own words.'}
              </p>
            </div>
          </motion.div>

          {/* Expanding Centered Composer */}
          <motion.div
            initial={welcomeStagger(0.08).initial}
            animate={welcomeStagger(0.08).animate}
            transition={welcomeStagger(0.08).transition}
            className="w-full"
          >
            <ChatComposer
              draft={draft}
              onDraftChange={onDraftChange}
              attachments={attachments}
              isUploadingAny={isUploadingAny}
              isGenerating={isGenerating}
              variant="welcome"
              focusTrigger={focusTrigger}
              onAddFiles={onAddFiles}
              onOpenLibraryPicker={onOpenLibraryPicker}
              onRemoveAttachment={onRemoveAttachment}
              onRetryUpload={onRetryUpload}
              onSend={onSend}
              onStopGenerating={onStopGenerating}
            />
          </motion.div>

          {/* Interactive Prompt Suggestions */}
          <motion.div
            initial={welcomeStagger(0.14).initial}
            animate={welcomeStagger(0.14).animate}
            transition={welcomeStagger(0.14).transition}
            className="flex w-full justify-center"
          >
            <SuggestedPrompts onSelectPrompt={handleSelectPrompt} />
          </motion.div>
        </div>
      </div>
    </div>
  );
}
