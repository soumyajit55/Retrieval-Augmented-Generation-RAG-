import { useCallback, useEffect, useRef, useState } from 'react';

const NEAR_BOTTOM_PX = 120;

/**
 * Intelligent chat scrolling: follows new messages only while near bottom,
 * exposes Jump-to-latest state scoped to the active thread, and never fights user scrolling.
 */
export function useChatScroll({ threadId, messageCount, streamingContent }) {
  const scrollContainerRef = useRef(null);
  const bottomAnchorRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const [scrolledUpKey, setScrolledUpKey] = useState(null);
  const activeKey = threadId || '__welcome__';

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom <= NEAR_BOTTOM_PX;
    isNearBottomRef.current = nearBottom;
    setScrolledUpKey((current) => {
      const next = nearBottom ? null : activeKey;
      return current === next ? current : next;
    });
  }, [activeKey]);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    isNearBottomRef.current = true;
    setScrolledUpKey(null);
  }, []);

  // Scroll cleanly to bottom when switching to an existing thread
  useEffect(() => {
    if (!threadId) {
      isNearBottomRef.current = true;
      return undefined;
    }
    const frameId = window.requestAnimationFrame(() => {
      const el = scrollContainerRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
        isNearBottomRef.current = true;
        setScrolledUpKey(null);
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, [threadId]);

  // Follow new committed turns if user is near bottom
  useEffect(() => {
    if (!isNearBottomRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messageCount]);

  // Follow streamed chunks without competing smooth scroll animations
  useEffect(() => {
    if (!streamingContent || !isNearBottomRef.current) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [streamingContent]);

  return {
    scrollContainerRef,
    bottomAnchorRef,
    showJumpButton: Boolean(threadId && scrolledUpKey === activeKey),
    handleScroll,
    scrollToBottom,
  };
}
