import { useState, useRef, useCallback, useEffect } from 'react';

interface UseScrollToBottomProps {
  conversationLoading: boolean;
  loadingMoreMessages: boolean;
  hasNewMessages: boolean;
}

interface UseScrollToBottomReturn {
  showScrollToBottom: boolean;
  setShowScrollToBottom: (show: boolean) => void;
  hasNewMessages: boolean;
  setHasNewMessages: (hasNew: boolean) => void;
  shouldScrollToBottom: boolean;
  setShouldScrollToBottom: (should: boolean) => void;
  isScrolling: boolean;
  setIsScrolling: (scrolling: boolean) => void;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  scrollAreaRef: React.RefObject<HTMLDivElement>;
  isUserNearBottom: () => boolean;
  scrollToBottom: (force?: boolean) => void;
}

export const useScrollToBottom = ({
  conversationLoading,
  loadingMoreMessages,
  hasNewMessages: hasNewMessagesProp
}: UseScrollToBottomProps): UseScrollToBottomReturn => {
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(hasNewMessagesProp);
  const [shouldScrollToBottom, setShouldScrollToBottom] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Check if user is near the bottom of the scroll area
  const isUserNearBottom = useCallback(() => {
    if (!scrollAreaRef.current) return true;
    const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current;
    const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
    
    // Update showScrollToBottom state based on position and new messages
    setShowScrollToBottom(!isNearBottom && hasNewMessages);
    
    return isNearBottom;
  }, [hasNewMessages]);

  const scrollToBottom = useCallback((force = false) => {
    console.log("scrollToBottom", { force, conversationLoading, loadingMoreMessages });
    
    // Don't scroll if we're still loading conversation or more messages (unless forced)
    if (!force && (conversationLoading || loadingMoreMessages)) {
      console.log("Skipping scroll - still loading");
      return;
    }
    
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        setHasNewMessages(false); // Clear new messages flag
        setShowScrollToBottom(false); // Hide scroll button
      }
    }, force ? 500 : 200); // Longer delay when forced
  }, [conversationLoading, loadingMoreMessages]);

  // Handle shouldScrollToBottom flag changes
  useEffect(() => {
    if (shouldScrollToBottom && !conversationLoading && !loadingMoreMessages) {
      console.log('shouldScrollToBottom triggered - scrolling to bottom with delay');
      const timer = setTimeout(() => {
        scrollToBottom(true);
        setShouldScrollToBottom(false);
      }, 300);

      return () => clearTimeout(timer);
    }
  }, [shouldScrollToBottom, conversationLoading, loadingMoreMessages, scrollToBottom]);

  return {
    showScrollToBottom,
    setShowScrollToBottom,
    hasNewMessages,
    setHasNewMessages,
    shouldScrollToBottom,
    setShouldScrollToBottom,
    isScrolling,
    setIsScrolling,
    messagesEndRef,
    scrollAreaRef,
    isUserNearBottom,
    scrollToBottom
  };
};
