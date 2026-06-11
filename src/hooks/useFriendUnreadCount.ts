import { useChatUnreadStore } from '@/store/chatUnreadStore';
import type { FriendUnreadData } from '@/store/chatUnreadStore';
import { useMemo } from 'react';

/**
 * Hook to get unread count for a specific friend
 * @param friendId - The ID of the friend/user
 * @returns unread count for the friend
 */
export const useFriendUnreadCount = (friendId: string): number => {
  return useChatUnreadStore((state) => 
    state.friendsUnreadData[friendId]?.unreadCount || 0
  );
};

/**
 * Hook to get complete unread data for a specific friend
 * @param friendId - The ID of the friend/user
 * @returns complete unread data including count, last message, etc.
 */
export const useFriendUnreadData = (friendId: string): FriendUnreadData | null => {
  return useChatUnreadStore((state) => 
    state.friendsUnreadData[friendId] || null
  );
};

/**
 * Hook to check if a friend has unread messages
 * @param friendId - The ID of the friend/user
 * @returns boolean indicating if friend has unread messages
 */
export const useFriendHasUnread = (friendId: string): boolean => {
  return useChatUnreadStore((state) => 
    (state.friendsUnreadData[friendId]?.unreadCount || 0) > 0
  );
};

/**
 * Hook to get unread counts for multiple friends
 * @param friendIds - Array of friend IDs
 * @returns Record of friendId to unread count
 */
export const useMultipleFriendsUnreadCount = (friendIds: string[]): Record<string, number> => {
  const friendsUnreadData = useChatUnreadStore((state) => state.friendsUnreadData);
  
  return useMemo(() => {
    const counts: Record<string, number> = {};
    friendIds.forEach(friendId => {
      counts[friendId] = friendsUnreadData[friendId]?.unreadCount || 0;
    });
    return counts;
  }, [friendsUnreadData, friendIds]);
};

/**
 * Hook to get all friends with unread messages
 * @returns Array of friends who have unread messages
 */
export const useAllFriendsWithUnread = (): Array<{ friendId: string; data: FriendUnreadData }> => {
  const friendsUnreadData = useChatUnreadStore((state) => state.friendsUnreadData);
  
  return useMemo(() => {
    return Object.entries(friendsUnreadData)
      .filter(([_, data]) => data.unreadCount > 0)
      .map(([friendId, data]) => ({ friendId, data }));
  }, [friendsUnreadData]);
};

/**
 * Hook to get total unread count (reactive)
 * @returns total unread count across all friends
 */
export const useTotalUnreadCount = (): number => {
  const friendsUnreadData = useChatUnreadStore((state) => state.friendsUnreadData);
  
  return useMemo(() => {
    return Object.values(friendsUnreadData).reduce(
      (sum, data) => sum + (data?.unreadCount || 0),
      0
    );
  }, [friendsUnreadData]);
};

/**
 * Hook to get unread store actions
 * @returns object with all store actions
 */
export const useUnreadActions = () => {
  return useChatUnreadStore((state) => ({
    // Core actions
    updateFriendUnreadCount: state.updateFriendUnreadCount,
    clearFriendUnreadCount: state.clearFriendUnreadCount,
    setFriendUnreadCount: state.setFriendUnreadCount,
    clearAllUnreadCounts: state.clearAllUnreadCounts,
    batchUpdateUnreadCounts: state.batchUpdateUnreadCounts,
    initializeFriendsUnreadData: state.initializeFriendsUnreadData,
    
    // Getters
    getFriendUnreadCount: state.getFriendUnreadCount,
    getFriendUnreadData: state.getFriendUnreadData,
    getTotalUnreadCount: state.getTotalUnreadCount,
    getAllFriendsWithUnread: state.getAllFriendsWithUnread,
    hasFriendUnreadMessages: state.hasFriendUnreadMessages,
    getFriendsUnreadCounts: state.getFriendsUnreadCounts,
  }));
};

/**
 * Hook for batch operations on multiple friends
 * @param friendIds - Array of friend IDs to work with
 * @returns object with batch operations for the specified friends
 */
export const useBatchUnreadOperations = (friendIds: string[]) => {
  const { batchUpdateUnreadCounts, clearFriendUnreadCount } = useUnreadActions();
  const unreadCounts = useMultipleFriendsUnreadCount(friendIds);
  
  return useMemo(() => ({
    // Current state
    unreadCounts,
    totalUnread: Object.values(unreadCounts).reduce((sum, count) => sum + count, 0),
    hasAnyUnread: Object.values(unreadCounts).some(count => count > 0),
    
    // Batch operations
    setAllCounts: (count: number) => {
      const updates = friendIds.map(friendId => ({ friendId, unreadCount: count }));
      batchUpdateUnreadCounts(updates);
    },
    
    clearAllCounts: () => {
      friendIds.forEach(friendId => clearFriendUnreadCount(friendId));
    },
    
    incrementAllCounts: (increment: number = 1) => {
      const updates = friendIds.map(friendId => ({ 
        friendId, 
        unreadCount: (unreadCounts[friendId] || 0) + increment 
      }));
      batchUpdateUnreadCounts(updates);
    },
  }), [friendIds, unreadCounts, batchUpdateUnreadCounts, clearFriendUnreadCount]);
};
