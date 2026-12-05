import { memo, useState } from 'react';
import { motion } from 'framer-motion';
import BrandMark from '../BrandMark';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import MarkdownRenderer from './MarkdownRenderer';
import MessageActions from './MessageActions';
import SourcesPanel from './SourcesPanel';

/**
 * Left-aligned editorial AI response block wrapped in React.memo so committed
 * historical turns do not re-render while a live reply streams.
 */
const AssistantMessage = memo(function AssistantMessage({
  answer = '',
  citations = [],
  isStreaming = false,
  statusStage = '',
  defaultSourcesOpen = false,
  onOpenCitation,
}) {
  const { messageTransition } = useChatAnimation();
  const [sourcesExpanded, setSourcesExpanded] = useState(defaultSourcesOpen);

  return (
    <motion.article
      initial={messageTransition.initial}
      animate={messageTransition.animate}
      transition={messageTransition.transition}
      className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-4"
    >
      {/* Mobile subtle AI badge row */}
      <div className="flex items-center gap-2 sm:hidden">
        <div
          className={`flex h-7 w-7 items-center justify-center rounded-full border bg-surface-container ${
            isStreaming ? 'border-accent/50 bg-accent-container/60' : 'border-outline'
          }`}
        >
          <BrandMark className="h-3.5 w-3.5 text-accent" />
        </div>
        <span className="font-label text-[12px] font-medium text-on-surface-variant">
          Second Brain
        </span>
      </div>

      {/* Desktop avatar rail */}
      <div
        className={`mt-0.5 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border sm:flex ${
          isStreaming
            ? 'border-accent/50 bg-accent-container'
            : 'border-outline bg-surface-container'
        }`}
      >
        <BrandMark className="h-4 w-4 text-accent" />
      </div>

      {/* Answer Content */}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {answer ? (
          <MarkdownRenderer
            content={answer}
            citations={citations}
            onOpenCitation={(cit, index) => onOpenCitation?.(cit, index, citations)}
            showStreamingCursor={isStreaming}
          />
        ) : statusStage ? (
          <p className="font-body text-[14px] text-on-surface-variant">{statusStage}</p>
        ) : null}

        {!isStreaming && answer && (
          <>
            <MessageActions
              answerText={answer}
              citations={citations}
              isSourcesExpanded={sourcesExpanded}
              onToggleSources={() => setSourcesExpanded((current) => !current)}
            />

            <SourcesPanel
              citations={citations}
              isExpanded={sourcesExpanded}
              onCollapse={() => setSourcesExpanded(false)}
              onPreviewCitation={(cit, index) => onOpenCitation?.(cit, index, citations)}
            />
          </>
        )}
      </div>
    </motion.article>
  );
});

export default AssistantMessage;
