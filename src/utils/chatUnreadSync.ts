import { useChatUnreadStore } from '@/store/chatUnreadStore';
import type { Friend } from '@/services/ChatService';

/**
 * Utility functions to sync unread counts between Zustand store and server/context
 */

export const useChatUnreadSync = () => {
  const {
    updateFriendUnreadCount,
    clearFriendUnreadCount,
    setFriendUnreadCount,
    getFriendUnreadCount,
    getTotalUnreadCount,
    initializeFriendsUnreadData,
    batchUpdateUnreadCounts,
  } = useChatUnreadStore();

  /**
   * Sync friends data with current store state
   * This ensures the friends array has the latest unread counts from persistent storage
   */
  const syncFriendsWithStore = (friends: Friend[]): Friend[] => {
    return friends.map(friend => ({
      ...friend,
      unreadCount: getFriendUnreadCount(friend.id) || 0,
    }));
  };

  /**
   * Initialize store with server data on app start/login
   */
  const initializeFromServer = (serverFriends: Array<{ id: string; unreadCount?: number }>) => {
    initializeFriendsUnreadData(serverFriends);
  };

  /**
   * Handle incoming message and update unread count
   */
  const handleIncomingMessage = (
    senderId: string,
    currentUserId: string,
    currentConversationId?: string,
    messageConversationId?: string,
    isChatOpen?: boolean
  ) => {
    // Don't increment for own messages
    if (senderId === currentUserId) return;

    // If chat is open and message is for current conversation, don't increment
    if (
      isChatOpen &&
      currentConversationId &&
      messageConversationId === currentConversationId
    ) {
      return;
    }

    // Otherwise increment unread count
    updateFriendUnreadCount(senderId, 1);
  };

  /**
   * Clear unread count when user reads messages
   */
  const markAsRead = (friendId: string) => {
    clearFriendUnreadCount(friendId);
  };

  /**
   * Get current unread count for a specific friend
   */
  const getUnreadCount = (friendId: string): number => {
    return getFriendUnreadCount(friendId);
  };

  /**
   * Get total unread count across all friends
   */
  const getTotalUnread = (): number => {
    return getTotalUnreadCount();
  };

  /**
   * Batch update multiple friends' unread counts (useful for server sync)
   */
  const batchUpdate = (updates: Array<{ friendId: string; unreadCount: number }>) => {
    batchUpdateUnreadCounts(updates);
  };

  /**
   * Set specific unread count for a friend (useful for server sync)
   */
  const setUnreadCount = (friendId: string, count: number) => {
    setFriendUnreadCount(friendId, count);
  };

  return {
    syncFriendsWithStore,
    initializeFromServer,
    handleIncomingMessage,
    markAsRead,
    getUnreadCount,
    getTotalUnread,
    batchUpdate,
    setUnreadCount,
  };
};

/**
 * Hook to get real-time total unread count for UI components
 */
export const useTotalUnreadCount = () => {
  const { getTotalUnreadCount } = useChatUnreadStore();
  return getTotalUnreadCount();
};
