import React, { useContext, useEffect } from 'react';
import ChatBubble from './ChatBubble';
import ChatWidgetWithService from './ChatWidgetWithService'
import { useChatUI } from '@/contexts/ChatUIContext';
import { useChatContext } from '@/contexts/ChatContext';
import { useCurrentUser } from '@/entities/User/service/userService';
import { usePermissions } from '@/hooks/usePermissions';
import { PermissionCode } from '@/@types/users';
import { chatSocketService } from '@/services/ChatSocketService';
import { usePresenceNotification } from '@/hooks/usePresenceNotification';
import { useChatUnreadStore } from '@/store/chatUnreadStore';
import type { Message } from '@/services/ChatService';
import UserOnlineContext, { type UserStatus } from '@/providers/context/UserOnlineContext';

const FloatingChat: React.FC = () => {
  const { isOpen, hasNewMessages, totalUnreadCount, toggleChat, closeChat, setTotalUnreadCount, setHasNewMessages } = useChatUI();
  const { newUserStatus } = useContext(UserOnlineContext);
  const { data: currentUser } = useCurrentUser();
  const { hasPermission } = usePermissions();
  
  // Check if user has LIVE_CHAT permission
  const canAccessChat = hasPermission(PermissionCode.LIVE_CHAT);
  
  // Initialize presence notification hook
  const { notifyPresenceChange, cleanup } = usePresenceNotification({
    enableSound: true,
    enableToast: true,
    soundVolume: 0.7,
  });
  
  // Use Zustand store for unread count with reactive selector
  const unreadStore = useChatUnreadStore();
  const { getTotalUnreadCount } = unreadStore;
  
  // Subscribe to friendsUnreadData changes to trigger re-renders
  const friendsUnreadData = useChatUnreadStore(state => state.friendsUnreadData);
  
  // Get chat data from shared context
  const { 
    friends, 
    updateFriendUnreadCount, 
    updateFriendOnlineStatus,
    receiveMessage, 
    currentConversation,
    fetchFriends
  } = useChatContext();

  const handlePresence = (presenceStatus: UserStatus) => {
    const { userId, status, timestamp } = presenceStatus;

    // Bỏ qua nếu là currentUser
    if (userId === currentUser?.id) return;

    // Tìm tên bạn bè để hiển thị
    const friend = friends.find((f) => f.id === userId);
    const friendName = friend?.name || "Unknown";

    // Cập nhật trạng thái và lấy trạng thái cũ
    const previousStatus = updateFriendOnlineStatus(
      userId,
      status,
      status === "offline" && timestamp ? new Date(timestamp) : undefined
    );

    // Gửi thông báo & phát âm thanh
    if (isOpen) {
      notifyPresenceChange(friendName, status, previousStatus);
    }
  };

  // Initialize total unread count from store immediately when component mounts
  useEffect(() => {
    if (canAccessChat) {
      // Add a small delay to ensure store is hydrated from localStorage
      const timer = setTimeout(() => {
        const initialTotal = getTotalUnreadCount();
        console.log('FloatingChat mounted - setting initial unread count from store:', initialTotal);
        console.log('Current localStorage data:', localStorage.getItem('chat-unread-storage'));
        console.log('Current friendsUnreadData:', friendsUnreadData);
        setTotalUnreadCount(initialTotal);
        setHasNewMessages(initialTotal > 0);
      }, 100); // Small delay to ensure hydration
      
      return () => clearTimeout(timer);
    }
  }, []); // Run only once on mount

  // Subscribe to store unread count changes (this is the main driver)
  useEffect(() => {
    if (canAccessChat) {
      const currentTotal = getTotalUnreadCount();
      console.log('Store/friends changed, updating unread count:', currentTotal);
      console.log('Current friendsUnreadData keys:', Object.keys(friendsUnreadData));
      console.log('Current friendsUnreadData values:', Object.values(friendsUnreadData));
      setTotalUnreadCount(currentTotal);
      setHasNewMessages(currentTotal > 0);
    } else {
      setTotalUnreadCount(0);
      setHasNewMessages(false);
    }
  }, [getTotalUnreadCount, canAccessChat, setTotalUnreadCount, setHasNewMessages, friends, friendsUnreadData]); // Add friendsUnreadData to trigger when store changes

  // Fetch friends when user is available and has permission
  useEffect(() => {
    if (currentUser?.id && canAccessChat) {
      console.log('Fetching friends for FloatingChat');
      fetchFriends().then(() => {
        console.log('Friends fetched successfully in FloatingChat');
      }).catch(error => {
        console.error('Failed to fetch friends in FloatingChat:', error);
      });
    }
  }, [currentUser?.id, canAccessChat, fetchFriends]);

  // Connect to socket when user is available and has permission
  useEffect(() => {
    if (currentUser?.id && canAccessChat) {
      console.log('Connecting to chat socket for user:', currentUser.id);
      chatSocketService.connect(currentUser.id);
    } else {
      // Disconnect when user is not available or doesn't have permission
      console.log('User not available or no permission, disconnecting socket');
      chatSocketService.disconnect();
    }

    return () => {
      // Cleanup when component unmounts completely
      chatSocketService.disconnect();
    };
  }, [currentUser?.id, canAccessChat]);

  // Handle incoming messages from socket
  useEffect(() => {
    // Only handle messages if user has chat permission
    if (!canAccessChat) return;
    
    const handleMessage = (message: Message) => {
      console.log('FloatingChat received message:', {
        messageId: message.id,
        senderId: message.senderId,
        receiverId: message.receiverId,
        conversationId: message.conversationId,
        currentConversationId: currentConversation?.id,
        isOpen,
        currentUserId: currentUser?.id
      });
      
      // Only process messages from other users
      const senderId = message.senderId;
      if (!senderId || senderId === currentUser?.id) {
        console.log('Ignoring message from self or no sender');
        return;
      }
      
      // Validate that the message conversation ID exists and is valid
      if (!message.conversationId) {
        console.log('Ignoring message without valid conversation ID');
        return;
      }
      
      // If chat is open and message is for current conversation, only add to conversation
      // Don't increment unread count since user can see it
      if (isOpen && currentConversation && message.conversationId === currentConversation.id) {
        console.log('Chat open for current conversation - adding message without unread increment');
        receiveMessage(message);
      } else {
        // For other conversations or when chat is closed, increment unread count
        console.log('Incrementing unread count for conversation:', message.conversationId, 'sender:', senderId);
        updateFriendUnreadCount(senderId, 1);
        
        // DON'T add message to conversation if it's not the current active one
        // Let the conversation be loaded when user switches to that friend
        console.log('Message not for current conversation - only updating unread count');
      }
    };

    // Subscribe to socket messages and presence updates
    const unsubscribeMessages = chatSocketService.onMessage(handleMessage);
    // const unsubscribePresence = chatSocketService.onPresence(handlePresence);

    return () => {
      unsubscribeMessages();
      // unsubscribePresence();
    };
  }, [canAccessChat, currentConversation, isOpen, receiveMessage, updateFriendUnreadCount, currentUser?.id, friends]);

  useEffect(() => {
    if (newUserStatus) {
      handlePresence(newUserStatus);
    }
  }, [newUserStatus]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
    };
  }, [cleanup]);

  return (
    <>
      {canAccessChat && (
        <>
          <ChatBubble 
            onClick={toggleChat} 
            hasNewMessages={hasNewMessages && !isOpen}
            unreadCount={totalUnreadCount}
          />
          <ChatWidgetWithService 
            isOpen={isOpen} 
            onClose={closeChat}
          />
        </>
      )}
    </>
  );
};

export default FloatingChat;
