import { useState, useEffect, useCallback } from 'react';
import { useCurrentUser } from '@/entities/User/service/userService';

interface UnreadConversation {
  conversationId: string;
  unreadCount: number;
  friendName: string;
  lastMessageId: string;
}

export const useUnreadMessages = () => {
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadConversations, setUnreadConversations] = useState<UnreadConversation[]>([]);
  const [loading, setLoading] = useState(false);
  const { data: currentUser } = useCurrentUser();

  // Simulate fetching unread count from localStorage or API
  const fetchUnreadCount = useCallback(async () => {
    if (!currentUser) return;
    
    try {
      setLoading(true);
      // Get from localStorage as fallback
      const stored = localStorage.getItem(`unread_messages_${currentUser.id}`);
      if (stored) {
        const data = JSON.parse(stored);
        setUnreadCount(data.totalCount || 0);
        setUnreadConversations(data.conversations || []);
      }
      
      // TODO: Replace with actual API call
      // const response = await ChatService.getInstance().getTotalUnreadCount();
      // setUnreadCount(response);
    } catch (error) {
      console.error('Failed to fetch unread messages:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const incrementUnreadCount = useCallback((conversationId: string, friendName: string, messageId: string) => {
    if (!currentUser) return;

    setUnreadCount(prev => prev + 1);
    setUnreadConversations(prev => {
      const existing = prev.find(c => c.conversationId === conversationId);
      if (existing) {
        return prev.map(c => 
          c.conversationId === conversationId 
            ? { ...c, unreadCount: c.unreadCount + 1, lastMessageId: messageId }
            : c
        );
      } else {
        return [...prev, { conversationId, unreadCount: 1, friendName, lastMessageId: messageId }];
      }
    });

    // Save to localStorage
    const newData = {
      totalCount: unreadCount + 1,
      conversations: unreadConversations
    };
    localStorage.setItem(`unread_messages_${currentUser.id}`, JSON.stringify(newData));
  }, [currentUser, unreadCount, unreadConversations]);

  const markConversationAsRead = useCallback((conversationId: string) => {
    if (!currentUser) return;

    setUnreadConversations(prev => {
      const conversation = prev.find(c => c.conversationId === conversationId);
      if (conversation) {
        setUnreadCount(prevCount => Math.max(0, prevCount - conversation.unreadCount));
        const newConversations = prev.filter(c => c.conversationId !== conversationId);
        
        // Update localStorage
        const newData = {
          totalCount: Math.max(0, unreadCount - conversation.unreadCount),
          conversations: newConversations
        };
        localStorage.setItem(`unread_messages_${currentUser.id}`, JSON.stringify(newData));
        
        return newConversations;
      }
      return prev;
    });
  }, [currentUser, unreadCount]);

  const clearAllUnread = useCallback(() => {
    if (!currentUser) return;
    
    setUnreadCount(0);
    setUnreadConversations([]);
    localStorage.removeItem(`unread_messages_${currentUser.id}`);
  }, [currentUser]);

  // Initial fetch
  useEffect(() => {
    if (currentUser) {
      fetchUnreadCount();
    }
  }, [currentUser, fetchUnreadCount]);

  return {
    unreadCount,
    unreadConversations,
    loading,
    fetchUnreadCount,
    incrementUnreadCount,
    markConversationAsRead,
    clearAllUnread
  };
};