import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface FriendUnreadData {
  id: string;
  unreadCount: number;
  lastMessageAt?: Date;
}

interface ChatUnreadState {
  // State
  friendsUnreadData: Record<string, FriendUnreadData>; // friendId -> unread data
  
  // Actions
  updateFriendUnreadCount: (friendId: string, increment: number) => void;
  clearFriendUnreadCount: (friendId: string) => void;
  setFriendUnreadCount: (friendId: string, count: number) => void;
  getFriendUnreadCount: (friendId: string) => number;
  getTotalUnreadCount: () => number;
  clearAllUnreadCounts: () => void;
  
  // Additional getters for hooks
  getFriendUnreadData: (friendId: string) => FriendUnreadData | null;
  getAllFriendsWithUnread: () => Array<{ friendId: string; data: FriendUnreadData }>;
  hasFriendUnreadMessages: (friendId: string) => boolean;
  getFriendsUnreadCounts: () => Record<string, number>;
  
  // Batch operations for better performance
  batchUpdateUnreadCounts: (updates: Array<{ friendId: string; unreadCount: number }>) => void;
  
  // Initialize from server data
  initializeFriendsUnreadData: (friends: Array<{ id: string; unreadCount?: number }>) => void;
}

export const useChatUnreadStore = create<ChatUnreadState>()(
  persist(
    (set, get) => ({
      friendsUnreadData: {},
      
      updateFriendUnreadCount: (friendId: string, increment: number) => {
        set((state) => {
          const currentData = state.friendsUnreadData[friendId] || { id: friendId, unreadCount: 0 };
          const newCount = Math.max(0, currentData.unreadCount + increment); // Ensure non-negative
          
          return {
            friendsUnreadData: {
              ...state.friendsUnreadData,
              [friendId]: {
                ...currentData,
                unreadCount: newCount,
                lastMessageAt: increment > 0 ? new Date() : currentData.lastMessageAt,
              },
            },
          };
        });
      },
      
      clearFriendUnreadCount: (friendId: string) => {
        set((state) => ({
          friendsUnreadData: {
            ...state.friendsUnreadData,
            [friendId]: {
              ...state.friendsUnreadData[friendId],
              unreadCount: 0,
            },
          },
        }));
      },
      
      setFriendUnreadCount: (friendId: string, count: number) => {
        set((state) => {
          const currentData = state.friendsUnreadData[friendId] || { id: friendId, unreadCount: 0 };
          return {
            friendsUnreadData: {
              ...state.friendsUnreadData,
              [friendId]: {
                ...currentData,
                unreadCount: Math.max(0, count), // Ensure non-negative
              },
            },
          };
        });
      },
      
      getFriendUnreadCount: (friendId: string) => {
        const state = get();
        return state.friendsUnreadData[friendId]?.unreadCount || 0;
      },
      
      getTotalUnreadCount: () => {
        const state = get();
        return Object.values(state.friendsUnreadData).reduce(
          (total, data) => total + data.unreadCount,
          0
        );
      },
      
      getFriendUnreadData: (friendId: string) => {
        const state = get();
        return state.friendsUnreadData[friendId] || null;
      },
      
      getAllFriendsWithUnread: () => {
        const state = get();
        return Object.entries(state.friendsUnreadData)
          .filter(([_, data]) => data.unreadCount > 0)
          .map(([friendId, data]) => ({ friendId, data }));
      },
      
      hasFriendUnreadMessages: (friendId: string) => {
        const state = get();
        return (state.friendsUnreadData[friendId]?.unreadCount || 0) > 0;
      },
      
      getFriendsUnreadCounts: () => {
        const state = get();
        const counts: Record<string, number> = {};
        Object.entries(state.friendsUnreadData).forEach(([friendId, data]) => {
          counts[friendId] = data.unreadCount || 0;
        });
        return counts;
      },
      
      clearAllUnreadCounts: () => {
        set((state) => {
          const clearedData: Record<string, FriendUnreadData> = {};
          Object.keys(state.friendsUnreadData).forEach((friendId) => {
            clearedData[friendId] = {
              ...state.friendsUnreadData[friendId],
              unreadCount: 0,
            };
          });
          return { friendsUnreadData: clearedData };
        });
      },
      
      batchUpdateUnreadCounts: (updates: Array<{ friendId: string; unreadCount: number }>) => {
        set((state) => {
          const newFriendsData = { ...state.friendsUnreadData };
          
          updates.forEach(({ friendId, unreadCount }) => {
            const currentData = newFriendsData[friendId] || { id: friendId, unreadCount: 0 };
            newFriendsData[friendId] = {
              ...currentData,
              unreadCount: Math.max(0, unreadCount), // Ensure non-negative
            };
          });
          
          return { friendsUnreadData: newFriendsData };
        });
      },
      
      initializeFriendsUnreadData: (friends: Array<{ id: string; unreadCount?: number }>) => {
        set((state) => {
          console.log('Store.initializeFriendsUnreadData called with:', friends);
          console.log('Current state.friendsUnreadData:', state.friendsUnreadData);
          
          const newFriendsData = { ...state.friendsUnreadData };
          
          friends.forEach((friend) => {
            // Only initialize if we don't have data for this friend or if server has newer data
            const existingData = newFriendsData[friend.id];
            const serverUnreadCount = friend.unreadCount || 0;
            
            console.log(`Processing friend ${friend.id}: existing=${existingData?.unreadCount || 0}, server=${serverUnreadCount}`);
            
            if (!existingData) {
              // No local data, use server data
              console.log(`No existing data for ${friend.id}, using server: ${serverUnreadCount}`);
              newFriendsData[friend.id] = {
                id: friend.id,
                unreadCount: serverUnreadCount,
              };
            } else {
              // We have local data, keep the higher count (in case user got messages while offline)
              const finalCount = Math.max(existingData.unreadCount, serverUnreadCount);
              console.log(`Existing data for ${friend.id}: existing=${existingData.unreadCount}, server=${serverUnreadCount}, final=${finalCount}`);
              newFriendsData[friend.id] = {
                ...existingData,
                unreadCount: finalCount,
              };
            }
          });
          
          console.log('Final newFriendsData:', newFriendsData);
          return { friendsUnreadData: newFriendsData };
        });
      },
    }),
    {
      name: "chat-unread-storage", // localStorage key
      version: 1, // version for migration support
    }
  )
);
