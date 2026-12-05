import { useVirtualizer } from '@tanstack/react-virtual';
import BrandMark from '../BrandMark';
import UserMessage from './UserMessage';
import AssistantMessage from './AssistantMessage';
import TypingIndicator from './TypingIndicator';
import ChatErrorState from './ChatErrorState';

const VIRTUALIZE_THRESHOLD = 25;

function TurnBlock({
  turn,
  index,
  threadAttachments,
  onOpenAttachment,
  onOpenCitation,
}) {
  const isFirstTurn = index === 0;
  const turnDocs = turn.fileNames?.length
    ? turn.fileNames.map((name, idx) => ({
      id: turn.documentIds?.[idx],
      name,
    }))
    : (isFirstTurn ? threadAttachments : []);

  return (
    <div className="flex flex-col gap-7">
      {turn.question && (
        <UserMessage
          question={turn.question}
          attachments={turnDocs}
          animateEntrance={Boolean(turn.isPendingUserTurn)}
          onOpenAttachment={onOpenAttachment}
        />
      )}
      {turn.answer && (
        <AssistantMessage
          answer={turn.answer}
          citations={turn.citations || []}
          onOpenCitation={onOpenCitation}
        />
      )}
    </div>
  );
}

function VirtualizedTurnList({
  messages,
  threadAttachments,
  scrollContainerRef,
  onOpenAttachment,
  onOpenCitation,
}) {
  'use no memo';
  // eslint-disable-next-line react-hooks/incompatible-library
  const virtualizer = useVirtualizer({
    count: messages.length,
    getScrollElement: () => scrollContainerRef?.current || null,
    estimateSize: () => 260,
    overscan: 5,
  });

  return (
    <div
      style={{
        height: `${virtualizer.getTotalSize()}px`,
        width: '100%',
        position: 'relative',
      }}
    >
      {virtualizer.getVirtualItems().map((virtualRow) => {
        const turn = messages[virtualRow.index];
        return (
          <div
            key={turn.id || virtualRow.key}
            data-index={virtualRow.index}
            ref={virtualizer.measureElement}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualRow.start}px)`,
              paddingBottom: '2rem',
            }}
          >
            <TurnBlock
              turn={turn}
              index={virtualRow.index}
              threadAttachments={threadAttachments}
              onOpenAttachment={onOpenAttachment}
              onOpenCitation={onOpenCitation}
            />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Renders chronological conversation turns with a centered 820px reading column,
 * using TanStack Virtual automatically when a thread exceeds 25 turns.
 */
export default function ChatMessages({
  messages = [],
  threadAttachments = [],
  currentStream = null,
  currentError = null,
  isGenerating = false,
  scrollContainerRef,
  onOpenAttachment,
  onOpenCitation,
  onRetry,
  onDismissError,
}) {
  const useVirtual = messages.length >= VIRTUALIZE_THRESHOLD;

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-8">
      {useVirtual ? (
        <VirtualizedTurnList
          messages={messages}
          threadAttachments={threadAttachments}
          scrollContainerRef={scrollContainerRef}
          onOpenAttachment={onOpenAttachment}
          onOpenCitation={onOpenCitation}
        />
      ) : (
        messages.map((turn, index) => (
          <TurnBlock
            key={turn.id || `turn-${index}`}
            turn={turn}
            index={index}
            threadAttachments={threadAttachments}
            onOpenAttachment={onOpenAttachment}
            onOpenCitation={onOpenCitation}
          />
        ))
      )}

      {/* Live Generating Turn (Typing Indicator + Progressive Stream) */}
      {isGenerating && (
        <div className="flex flex-col gap-4">
          {currentStream?.answerText ? (
            <div className="flex flex-col gap-3">
              <div className="sm:pl-12">
                <TypingIndicator stage={currentStream.statusStage || 'Preparing your answer…'} />
              </div>
              <AssistantMessage
                answer={currentStream.answerText}
                citations={currentStream.citations || []}
                isStreaming
                onOpenCitation={onOpenCitation}
              />
            </div>
          ) : (
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent/50 bg-accent-container">
                <BrandMark className="h-4 w-4 text-accent" />
              </div>
              <div className="pt-0.5">
                <TypingIndicator stage={currentStream?.statusStage || 'Preparing your answer…'} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Recoverable Error Card */}
      {currentError && (
        <ChatErrorState
          title={currentError.title}
          message={currentError.message}
          onRetry={onRetry}
          onDismiss={onDismissError}
        />
      )}
    </div>
  );
}
