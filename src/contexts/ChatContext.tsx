import React, { createContext, useContext } from 'react';
import { useChat } from '@/hooks/useChat';
import type { Friend, Message, Conversation } from '@/services/ChatService';

interface ChatContextType {
  // Data
  friends: Friend[];
  conversations: Conversation[];
  currentConversation: Conversation | null;
  messages: Message[];
  loading: boolean;
  conversationLoading: boolean;
  loadingMoreMessages: boolean;
  error: string | null;
  hasMoreMessages: boolean;

  // Actions
  fetchFriends: () => Promise<void>;
  startConversationWithFriend: (friendId: string) => Promise<Conversation>;
  sendMessageToFriend: (text: string) => Promise<Message>;
  triggerMessageSystem: (text: string, receiverId: string) => Promise<Message>;
  loadConversationMessages: (conversationId: string, page?: number) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  markMessagesAsRead: (messageIds: string[]) => Promise<void>;
  getOnlineFriends: () => Promise<Friend[]>;
  addFriend: (friendId: string) => Promise<Friend>;
  removeFriend: (friendId: string) => Promise<void>;
  receiveMessage: (message: Message) => void;
  updateFriendUnreadCount: (friendId: string, increment?: number) => void;
  clearFriendUnreadCount: (friendId: string) => void;
  updateFriendOnlineStatus: (friendId: string, status: 'online' | 'offline', lastSeen?: Date) => 'online' | 'offline' | undefined;
  resetFriendsFetched: () => void;
  selectFirstFriend: () => Promise<Conversation | null>;
  setCurrentConversation: (conversation: Conversation | null) => void;
  clearError: () => void;
  clearMessages: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const chatData = useChat({ autoFetchFriends: false });

  return (
    <ChatContext.Provider value={chatData}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};
