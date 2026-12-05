import { motion } from 'framer-motion';
import { useChatAnimation } from '../../hooks/useChatAnimation';
import { FileTypeIcon } from '../library/FileTypeVisuals';

/**
 * Right-aligned elevated user message bubble with optional clickable source chips.
 */
export default function UserMessage({
  question,
  attachments = [],
  animateEntrance = false,
  onOpenAttachment,
}) {
  const { messageTransition } = useChatAnimation();

  return (
    <motion.div
      initial={animateEntrance ? messageTransition.initial : false}
      animate={messageTransition.animate}
      transition={messageTransition.transition}
      className="flex flex-col items-end gap-2"
    >
      {attachments.length > 0 && (
        <div className="flex flex-wrap justify-end gap-2">
          {attachments.map((doc, index) => {
            const label = doc.name || doc.title || doc;
            const clickable = Boolean(doc?.id && !doc.isDeleted);
            return (
              <button
                key={`${index}-${doc?.id || label}`}
                type="button"
                disabled={!clickable}
                onClick={() => clickable && onOpenAttachment?.(doc)}
                className={`inline-flex items-center gap-2 rounded-[8px] border border-outline bg-surface-container-low px-3 py-1.5 font-mono text-[12px] text-on-surface transition-colors duration-120 ${
                  clickable ? 'hover:border-accent cursor-pointer' : 'opacity-70 cursor-default'
                }`}
              >
                <FileTypeIcon document={typeof doc === 'string' ? { name: doc } : doc} className="h-3.5 w-3.5 shrink-0" />
                <span className="max-w-[200px] truncate">{label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="max-w-[88%] rounded-[14px] border border-outline bg-accent-container/45 px-4 py-3 sm:max-w-xl sm:px-5 sm:py-3.5">
        <p className="whitespace-pre-wrap font-body text-[15.5px] leading-[1.6] text-on-surface sm:text-[16px]">
          {question}
        </p>
      </div>
    </motion.div>
  );
}
