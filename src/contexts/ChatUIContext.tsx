import React, { createContext, useState, useContext, useCallback } from 'react';
import type { ReactNode } from 'react';

interface ChatUIContextType {
  isOpen: boolean;
  hasNewMessages: boolean;
  totalUnreadCount: number; // Total unread count from all friends
  initialFriendId: string | null; // ID of the friend to start the conversation with
  openChat: (friendId?: string) => void; // Open chat, optionally with a specific friendId
  closeChat: () => void;
  toggleChat: () => void;
  setHasNewMessages: (hasNew: boolean) => void;
  setTotalUnreadCount: (count: number) => void; // Set total unread count
  resetUnreadCount: () => void; // Reset unread count to 0
  clearInitialFriendId: () => void; // Clear the initial friend ID after use
}

const ChatUIContext = createContext<ChatUIContextType | undefined>(undefined);

export const ChatUIProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasNewMessages, setHasNewMessages] = useState(false); // Changed from true to false
  const [totalUnreadCount, setTotalUnreadCount] = useState(0); // Total unread count
  const [initialFriendId, setInitialFriendId] = useState<string | null>(null);

  const openChat = useCallback((friendId?: string) => {
    console.log("📞 ChatUIContext.openChat called", { 
      friendId, 
      currentInitialFriendId: initialFriendId,
      isCurrentlyOpen: isOpen,
      timestamp: new Date().toISOString()
    });
    
    if (friendId) {
      // CRITICAL FIX: Force sequence để tránh race condition
      console.log("🎯 Opening chat with specific friend:", friendId);
      
      // Only force clear if it's different from current
      if (initialFriendId !== friendId) {
        console.log("⚠️ Force clearing previous initialFriendId:", initialFriendId, "-> new:", friendId);
        setInitialFriendId(null);
        
        // Use requestAnimationFrame để đảm bảo state được clear
        requestAnimationFrame(() => {
          setInitialFriendId(friendId);
          console.log("✅ Set new initialFriendId:", friendId);
          setIsOpen(true);
        });
      } else {
        console.log("👍 Same friend, just opening chat");
        setIsOpen(true);
      }
      
    } else {
      // Opening from bubble - reset everything
      setInitialFriendId(null);
      setHasNewMessages(false);
      setTotalUnreadCount(0);
      setIsOpen(true);
      console.log("🔵 Opened from bubble - reset counts and cleared initialFriendId");
    }
  }, []); // Remove dependencies to avoid stale closures

  const closeChat = useCallback(() => {
    setIsOpen(false);
    setInitialFriendId(null); // Clear friendId on close
  }, []);

  const toggleChat = useCallback(() => {
    setIsOpen(prev => {
      if (!prev) {
        // Opening via toggle (bubble) - reset counts and don't set specific friend
        setHasNewMessages(false);
        setTotalUnreadCount(0);
        setInitialFriendId(null);
      } else {
        // Closing via toggle - clear friendId
        setInitialFriendId(null);
      }
      return !prev;
    });
  }, []);

  const resetUnreadCount = useCallback(() => {
    setTotalUnreadCount(0);
    setHasNewMessages(false);
  }, []);

  const clearInitialFriendId = useCallback(() => {
    console.log("ChatUIContext.clearInitialFriendId called");
    setInitialFriendId(null);
  }, []);

  const value = { 
    isOpen, 
    hasNewMessages,
    totalUnreadCount,
    initialFriendId,
    openChat, 
    closeChat, 
    toggleChat,
    setHasNewMessages,
    setTotalUnreadCount,
    resetUnreadCount,
    clearInitialFriendId
  };

  return (
    <ChatUIContext.Provider value={value}>
      {children}
    </ChatUIContext.Provider>
  );
};

export const useChatUI = () => {
  const context = useContext(ChatUIContext);
  if (context === undefined) {
    throw new Error('useChatUI must be used within a ChatUIProvider');
  }
  return context;
};
