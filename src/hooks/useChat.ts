import { useState, useEffect, useCallback, useRef } from 'react'
import ChatService, { type Friend, type Message, type Conversation } from '@/services/ChatService'
import { useChatUnreadStore } from '@/store/chatUnreadStore'

interface UseChatOptions {
  autoFetchFriends?: boolean
  autoFetchConversations?: boolean
}

export const useChat = (options: UseChatOptions = {}) => {
  const { autoFetchFriends = true, autoFetchConversations = true } = options;
  const [friends, setFriends] = useState<Friend[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversation, setCurrentConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(false) // For friends loading
  const [conversationLoading, setConversationLoading] = useState(false) // For conversation loading
  const [loadingMoreMessages, setLoadingMoreMessages] = useState(false) // For loading more messages
  const [error, setError] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [hasMoreMessages, setHasMoreMessages] = useState(true)
  const [friendsFetched, setFriendsFetched] = useState(false) // Track if friends have been fetched
  
  // Track current loading operation to prevent race condition
  const currentLoadingFriendRef = useRef<string | null>(null);

  const chatService = ChatService
  
  // Use Zustand store for unread count persistence
  const {
    updateFriendUnreadCount: updateUnreadInStore,
    clearFriendUnreadCount: clearUnreadInStore,
    getFriendUnreadCount,
    initializeFriendsUnreadData,
  } = useChatUnreadStore()

  // Fetch friends list
  const fetchFriends = useCallback(async () => {
    // Tránh gọi lại nếu đang loading hoặc đã fetch rồi
    if (loading || friendsFetched) {
      console.log("Skipping fetchFriends - already loading or fetched")
      return
    }

    console.log("Fetching friends for 1-on-1 chat")
    setLoading(true)
    setError(null)
    try {
      const friendsList = await chatService.getFriendsList()
      console.log("Friends list result:", friendsList)
      
      // Initialize unread data from server
      if (friendsList) {
        console.log("Current localStorage before init:", localStorage.getItem('chat-unread-storage'));
        
        // First initialize store with server data (this will merge intelligently)
        initializeFriendsUnreadData(friendsList.map(friend => ({
          id: friend.id,
          unreadCount: friend.unreadCount
        })));
        
        console.log("Current localStorage after init:", localStorage.getItem('chat-unread-storage'));
        
        // Then use the merged result from store for UI display
        const friendsWithPersistedUnread = friendsList.map(friend => {
          const persistedUnreadCount = getFriendUnreadCount(friend.id);
          console.log(`Friend ${friend.name}: server=${friend.unreadCount || 0}, persisted=${persistedUnreadCount}, using=${persistedUnreadCount}`);
          return {
            ...friend,
            unreadCount: persistedUnreadCount
          };
        });
        
        setFriends(friendsWithPersistedUnread)
      } else {
        setFriends([])
      }
      
      setFriendsFetched(true) // Đánh dấu đã fetch thành công
    } catch (err) {
      console.error("Error fetching friends:", err)
      setError(err instanceof Error ? err.message : 'Failed to fetch friends')
      // Không set friendsFetched = true khi có lỗi để có thể retry
    } finally {
      setLoading(false)
    }
  }, [chatService, loading, friendsFetched, initializeFriendsUnreadData, getFriendUnreadCount])

  // Start or get 1-on-1 conversation with a friend
  const startConversationWithFriend = useCallback(async (friendId: string) => {
    console.log(`🚀 Starting conversation with friend: ${friendId}`);
    console.log(`📝 Current loading friend: ${currentLoadingFriendRef.current}`);
    
    // Cancel any previous loading operation
    if (currentLoadingFriendRef.current && currentLoadingFriendRef.current !== friendId) {
      console.log(`🚫 Cancelling previous conversation loading for: ${currentLoadingFriendRef.current}, starting: ${friendId}`);
    }
    
    currentLoadingFriendRef.current = friendId;
    setConversationLoading(true) // Use separate loading state
    setError(null)
    setCurrentPage(1) // Reset pagination
    setHasMoreMessages(true) // Reset hasMore flag
    
    try {
      const conversation = await chatService.getOrCreateConversation(friendId)
      
      // Check if this is still the current loading operation
      if (currentLoadingFriendRef.current !== friendId) {
        console.log(`🚫 Discarding conversation for ${friendId}, current loading: ${currentLoadingFriendRef.current}`);
        return conversation; // Return but don't update state
      }
      
      console.log(`✅ Setting conversation for friend: ${friendId}`, {
        conversationId: conversation.id,
        currentLoadingFriend: currentLoadingFriendRef.current
      });
      setCurrentConversation(conversation)
      
      // Load messages for this conversation (first page - newest messages)
      const messageData = await chatService.getConversationMessages(conversation.id, 1)
      
      // Double check - ensure this is still the current operation
      if (currentLoadingFriendRef.current === friendId) {
        console.log(`💬 Loading messages for friend: ${friendId}, count: ${messageData.messages.length}`, {
          conversationId: conversation.id,
          currentLoadingFriend: currentLoadingFriendRef.current
        });
        setMessages(messageData.messages) // Reverse to show oldest first (for UI display)
        setHasMoreMessages(messageData.hasMoreMessages || messageData.currentPage < messageData.totalPages)
      } else {
        console.log(`🚫 Discarding messages for ${friendId}, current loading: ${currentLoadingFriendRef.current}`);
      }
      return conversation
    } catch (err) {
      // Only set error if this is still the current loading operation
      if (currentLoadingFriendRef.current === friendId) {
        setError(err instanceof Error ? err.message : 'Failed to start conversation')
      }
      throw err
    } finally {
      // Only reset loading state if this is still the current operation
      if (currentLoadingFriendRef.current === friendId) {
        setConversationLoading(false) // Reset conversation loading
        currentLoadingFriendRef.current = null;
      }
    }
  }, [chatService])

  const receiveMessage = useCallback(async (message: Message) => {
    console.log('Processing received message:', message)
    
    setMessages(prev => {
      // Check if message already exists to prevent duplicates
      const messageExists = prev.some(existingMessage => existingMessage.id === message.id);
      if (messageExists) {
        console.log('Message already exists, skipping:', message.id);
        return prev;
      }
      
      // Add the new message and sort by timestamp to maintain chronological order
      const updatedMessages = [...prev, message];
      const sortedMessages = updatedMessages.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      
      console.log('Added new message, total messages:', sortedMessages.length)
      return sortedMessages;
    });

    // Update friend's last activity and move to top of friends list
    setFriends(prev => {
      const updatedFriends = prev.map(friend => 
        friend.id === message.senderId 
          ? { 
              ...friend, 
              lastSeen: message.timestamp
            }
          : friend
      );
      
      // Sort friends: those with recent activity first
      return updatedFriends.sort((a, b) => {
        const aTime = a.lastSeen ? new Date(a.lastSeen).getTime() : 0;
        const bTime = b.lastSeen ? new Date(b.lastSeen).getTime() : 0;
        return bTime - aTime; // Most recent first
      });
    });
  }, [])

  // Send message to friend in current conversation
  const sendMessageToFriend = useCallback(async (
    message: string, 
    messageType: 'text' | 'image' | 'file' = 'text'
  ) => {
    if (!currentConversation) {
      throw new Error('No active conversation')
    }

    try {
      const sentMessage = await chatService.sendMessageToFriend(
        currentConversation.id, 
        message, 
        currentConversation.friend.id,
        messageType
      )
      
      // Add message to local state
      setMessages(prev => {
        // Check if message already exists to prevent duplicates
        const messageExists = prev.some(existingMessage => existingMessage.id === sentMessage.id);
        if (messageExists) {
          console.log('Sent message already exists, skipping:', sentMessage.id);
          return prev;
        }
        // Add the new message and sort by timestamp to maintain chronological order
        const updatedMessages = [...prev, sentMessage];
        return updatedMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
      });
      
      return sentMessage
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message')
      throw err
    }
  }, [chatService, currentConversation])

  const triggerMessageSystem = useCallback(async (
    message: string,
    receiverId: string
  ) => {
    try {
      const response = await chatService.triggerMessageSystem(message, receiverId)
      return response
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to trigger message')
      throw error
    }
  }, [chatService])

  // Get online friends
  const getOnlineFriends = useCallback(async () => {
    try {
      return await chatService.getOnlineFriends()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch online friends')
      return []
    }
  }, [chatService])

  // Load messages for current conversation
  const loadConversationMessages = useCallback(async (conversationId: string) => {
    if (!conversationId) return
    
    setConversationLoading(true) // Use separate loading state
    setCurrentPage(1) // Reset pagination
    setHasMoreMessages(true) // Reset hasMore flag
    try {
      const messageData = await chatService.getConversationMessages(conversationId, 1)
      setMessages(messageData.messages) // Reverse to show oldest first (for UI display)
      setHasMoreMessages(messageData.hasMoreMessages || messageData.currentPage < messageData.totalPages)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load messages')
    } finally {
      setConversationLoading(false) // Reset conversation loading
    }
  }, [chatService])

  // Load more messages for pagination (load OLDER messages)
  const loadMoreMessages = useCallback(async () => {
    if (!currentConversation || !hasMoreMessages || loadingMoreMessages) {
      console.log('Cannot load more messages:', { 
        hasConversation: !!currentConversation, 
        hasMoreMessages, 
        isLoading: loadingMoreMessages 
      });
      return;
    }
    
    const nextPage = currentPage + 1;
    console.log(`Loading more messages - Page ${nextPage} for conversation ${currentConversation.id}`);
    
    setLoadingMoreMessages(true);
    try {
      const messageData = await chatService.getConversationMessages(currentConversation.id, nextPage);
      
      if (messageData.messages && messageData.messages.length > 0) {
        // Filter out any messages that already exist to prevent duplicates
        const olderMessages = messageData.messages;
        setMessages(prev => {
          const existingIds = new Set(prev.map(msg => msg.id));
          const newMessages = olderMessages.filter(msg => !existingIds.has(msg.id));
          
          if (newMessages.length === 0) {
            console.log('All messages already exist, no new messages to add');
            return prev;
          }
          
          console.log(`Adding ${newMessages.length} new older messages out of ${olderMessages.length} loaded`);
          // Combine and sort all messages by timestamp to maintain chronological order
          const combinedMessages = [...newMessages, ...prev];
          return combinedMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        });
        setCurrentPage(nextPage);
        setHasMoreMessages(messageData.hasMoreMessages || messageData.currentPage < messageData.totalPages);
        
        console.log(`Loaded ${messageData.messages.length} older messages. Has more: ${messageData.hasMoreMessages}`);
      } else {
        setHasMoreMessages(false);
        console.log('No more messages to load');
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load more messages';
      setError(errorMessage);
      console.error('Error loading more messages:', err);
    } finally {
      setLoadingMoreMessages(false);
    }
  }, [chatService, currentConversation, hasMoreMessages, loadingMoreMessages, currentPage])

  // Add friend
  const addFriend = useCallback(async (friendId: string) => {
    try {
      const newFriend = await chatService.addFriend(friendId)
      setFriends(prev => [...prev, newFriend])
      return newFriend
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add friend')
      throw err
    }
  }, [chatService])

  // Remove friend
  const removeFriend = useCallback(async (friendId: string) => {
    try {
      await chatService.removeFriend(friendId)
      setFriends(prev => prev.filter(friend => friend.id !== friendId))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove friend')
      throw err
    }
  }, [chatService])

  // Mark messages as read
  const markMessagesAsRead = useCallback(async (messageIds: string[]) => {
    if (!currentConversation) return
    
    try {
      await chatService.markConversationMessagesAsRead(currentConversation.id, messageIds)
      // Update local messages read status
      setMessages(prev => prev.map(msg => 
        messageIds.includes(msg.id) ? { ...msg, readStatus: true } : msg
      ))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mark messages as read')
    }
  }, [chatService, currentConversation])

  // Update friend unread count and move to top
  const updateFriendUnreadCount = useCallback((friendId: string, increment: number = 1) => {
    // Update persistent store first
    updateUnreadInStore(friendId, increment);
    
    setFriends(prev => {
      const updatedFriends = prev.map(friend => 
        friend.id === friendId 
          ? { ...friend, unreadCount: getFriendUnreadCount(friendId) }
          : friend
      )
      
      // Sort friends: those with unread messages first, then by alphabetical order
      return updatedFriends.sort((a, b) => {
        const aHasUnread = (a.unreadCount || 0) > 0
        const bHasUnread = (b.unreadCount || 0) > 0
        
        // If both have unread or both don't have unread, sort alphabetically
        if (aHasUnread === bHasUnread) {
          return a.name.localeCompare(b.name)
        }
        
        // Friends with unread messages come first
        return bHasUnread ? 1 : -1
      })
    })
  }, [updateUnreadInStore, getFriendUnreadCount])

  // Clear unread count for a friend
  const clearFriendUnreadCount = useCallback((friendId: string) => {
    // Clear from persistent store first
    clearUnreadInStore(friendId);
    
    setFriends(prev => prev.map(friend => 
      friend.id === friendId 
        ? { ...friend, unreadCount: 0 }
        : friend
    ))
  }, [clearUnreadInStore])

  // Update friend online status
  const updateFriendOnlineStatus = useCallback((friendId: string, status: 'online' | 'offline', lastSeen?: Date) => {
    let previousStatus: 'online' | 'offline' | undefined;
    
    setFriends(prev => prev.map(friend => {
      if (friend.id === friendId) {
        previousStatus = friend.status;
        return { 
          ...friend, 
          status, 
          isOnline: status === 'online',
          lastSeen: lastSeen || (status === 'offline' ? new Date() : friend.lastSeen)
        };
      }
      return friend;
    }));
    
    return previousStatus;
  }, [])

  // Reset friends fetched status (useful when user changes or need to refetch)
  const resetFriendsFetched = useCallback(() => {
    setFriendsFetched(false)
  }, [])

  // Auto-select first friend when opening chat
  const selectFirstFriend = useCallback(async () => {
    if (friends.length > 0) {
      const firstFriend = friends[0]
      console.log('Auto-selecting first friend:', firstFriend.name)
      return await startConversationWithFriend(firstFriend.id)
    }
    return null
  }, [friends, startConversationWithFriend])

  // Auto-fetch data
  useEffect(() => {
    if (autoFetchFriends && !friendsFetched) {
      fetchFriends()
    }
  }, [autoFetchFriends, friendsFetched, fetchFriends])

  return {
    // Data
    friends,
    conversations,
    currentConversation,
    messages,
    loading, // Friends loading state
    conversationLoading, // Conversation loading state
    loadingMoreMessages, // Loading more messages state
    error,
    hasMoreMessages, // Whether there are more messages to load

    // Actions for 1-on-1 chat
    fetchFriends,
    startConversationWithFriend,
    sendMessageToFriend,
    triggerMessageSystem,
    loadConversationMessages,
    loadMoreMessages, // New function for loading more messages
    markMessagesAsRead,
    getOnlineFriends,
    addFriend,
    removeFriend,
    receiveMessage,
    updateFriendUnreadCount,
    clearFriendUnreadCount,
    updateFriendOnlineStatus,
    resetFriendsFetched,
    selectFirstFriend, // Add this new function
    // Utilities
    setCurrentConversation,
    clearError: () => setError(null),
    clearMessages: () => {
      console.log('🧹 Clearing messages and resetting loading state');
      currentLoadingFriendRef.current = null; // Reset loading ref
      setMessages([])
      setCurrentPage(1)
      setHasMoreMessages(true)
    }
  }
}
