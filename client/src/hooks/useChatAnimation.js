import { useReducedMotion } from 'framer-motion';

export const CHAT_EASING = [0.22, 1, 0.36, 1];

export const CHAT_DURATIONS = {
  pageEnter: 0.28,
  sidebarCollapse: 0.28,
  activeItem: 0.2,
  newMessage: 0.16,
  composerMove: 0.3,
  attachmentChip: 0.15,
  citationExpand: 0.2,
  modal: 0.25,
  dropdown: 0.14,
  drawer: 0.25,
  scrollButton: 0.18,
  toast: 0.2,
};

/**
 * Shared Framer Motion presets for the Chatbot workspace, automatically honoring reduced motion.
 */
export function useChatAnimation() {
  const prefersReducedMotion = useReducedMotion();

  const dur = (seconds) => (prefersReducedMotion ? 0.01 : seconds);

  return {
    prefersReducedMotion,
    easing: CHAT_EASING,
    pageTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, y: 6 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: dur(CHAT_DURATIONS.pageEnter), ease: CHAT_EASING },
    },
    welcomeStagger: (delay = 0) => ({
      initial: prefersReducedMotion ? false : { opacity: 0, y: 8 },
      animate: { opacity: 1, y: 0 },
      transition: {
        duration: dur(CHAT_DURATIONS.pageEnter),
        delay: prefersReducedMotion ? 0 : delay,
        ease: CHAT_EASING,
      },
    }),
    messageTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, y: 6 },
      animate: { opacity: 1, y: 0 },
      transition: { duration: dur(CHAT_DURATIONS.newMessage), ease: CHAT_EASING },
    },
    chipTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, scale: 0.98 },
      animate: { opacity: 1, scale: 1 },
      exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 },
      transition: { duration: dur(CHAT_DURATIONS.attachmentChip), ease: CHAT_EASING },
    },
    modalTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, scale: 0.98, y: 6 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98, y: 4 },
      transition: { duration: dur(CHAT_DURATIONS.modal), ease: CHAT_EASING },
    },
    accordionTransition: {
      initial: prefersReducedMotion ? false : { height: 0, opacity: 0 },
      animate: { height: 'auto', opacity: 1 },
      exit: prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 },
      transition: { duration: dur(CHAT_DURATIONS.citationExpand), ease: CHAT_EASING },
    },
    dropdownTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, y: -4 },
      animate: { opacity: 1, y: 0 },
      exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -4 },
      transition: { duration: dur(CHAT_DURATIONS.dropdown), ease: CHAT_EASING },
    },
    scrollButtonTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 6 },
      animate: { opacity: 1, scale: 1, y: 0 },
      exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92, y: 6 },
      transition: { duration: dur(CHAT_DURATIONS.scrollButton), ease: CHAT_EASING },
    },
    toastTransition: {
      initial: prefersReducedMotion ? false : { opacity: 0, y: -8, scale: 0.98 },
      animate: { opacity: 1, y: 0, scale: 1 },
      exit: prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.98 },
      transition: { duration: dur(CHAT_DURATIONS.toast), ease: CHAT_EASING },
    },
    sidebarTransition: {
      duration: dur(CHAT_DURATIONS.sidebarCollapse),
      ease: CHAT_EASING,
    },
    composerLayoutTransition: {
      duration: dur(CHAT_DURATIONS.composerMove),
      ease: CHAT_EASING,
    },
    activePillTransition: {
      duration: dur(CHAT_DURATIONS.activeItem),
      ease: CHAT_EASING,
    },
  };
}
