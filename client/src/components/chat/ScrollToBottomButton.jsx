import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { useChatAnimation } from '../../hooks/useChatAnimation';

/**
 * Floating button displayed when the user scrolls up in a conversation.
 */
export default function ScrollToBottomButton({ visible, onClick }) {
  const { scrollButtonTransition } = useChatAnimation();

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={onClick}
          initial={scrollButtonTransition.initial}
          animate={scrollButtonTransition.animate}
          exit={scrollButtonTransition.exit}
          transition={scrollButtonTransition.transition}
          aria-label="Jump to latest message"
          className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-container px-3.5 py-1.5 font-label text-[12px] font-medium text-on-surface shadow-xl transition-colors duration-120 hover:border-accent hover:bg-surface-container-high cursor-pointer"
        >
          <ArrowDown className="h-3.5 w-3.5 text-accent" />
          <span>Jump to latest</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}
