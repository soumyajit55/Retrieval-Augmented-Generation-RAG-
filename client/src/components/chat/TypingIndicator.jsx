/**
 * Subtle three-dot CSS keyframe indicator + honest stage feedback while waiting for AI output.
 */
export default function TypingIndicator({ stage = 'Preparing your answer…' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex w-fit items-center gap-2.5 rounded-full border border-outline bg-surface-container-low px-3.5 py-1.5"
    >
      <span className="inline-flex items-center gap-1" aria-hidden="true">
        <span className="sb-typing-dot h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="sb-typing-dot h-1.5 w-1.5 rounded-full bg-accent" />
        <span className="sb-typing-dot h-1.5 w-1.5 rounded-full bg-accent" />
      </span>
      <span className="font-label text-[12px] font-medium text-accent">{stage}</span>
    </div>
  );
}
