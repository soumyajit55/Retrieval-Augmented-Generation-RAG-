import { motion } from 'framer-motion';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';

/**
 * Recoverable inline error card matching Stitch Screen 12 ("Could not generate a response" + Retry).
 */
export default function ChatErrorState({
  title = 'Could not generate a response',
  message,
  onRetry,
  onDismiss,
}) {
  const { messageTransition } = useChatAnimation();

  return (
    <motion.div
      role="alert"
      initial={messageTransition.initial}
      animate={messageTransition.animate}
      transition={messageTransition.transition}
      className="flex flex-col justify-between gap-3 rounded-[12px] border border-[#D97770]/40 bg-[#D97770]/10 p-4 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#F2B8B5]" aria-hidden="true" />
        <div className="flex flex-col gap-0.5">
          <span className="font-title text-[15px] font-medium text-[#F2B8B5]">{title}</span>
          <p className="font-body text-[13px] leading-relaxed text-on-surface-variant">
            {message}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[36px] rounded-[8px] px-3 py-1.5 font-label text-[12.5px] text-on-surface-variant hover:text-on-surface cursor-pointer"
          >
            Dismiss
          </button>
        )}
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-[8px] border border-outline bg-surface-container px-4 py-1.5 font-label text-[12.5px] font-medium text-on-surface transition-colors duration-120 hover:bg-surface-container-high cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-accent" />
            <span>Retry</span>
          </button>
        )}
      </div>
    </motion.div>
  );
}
