import { useState, useEffect, useRef } from 'react';
import { io, type Socket } from 'socket.io-client';
import type { Message, Conversation } from '@/services/ChatService';
import type { User } from '@/@types/users';

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

interface UseChatSocketProps {
  isOpen: boolean;
  currentUser: User | null;
  currentConversation: Conversation | null;
  receiveMessage: (message: Message) => void;
  updateFriendUnreadCount: (friendId: string, count: number) => void;
  isUserNearBottom: () => boolean;
  setHasNewMessages: (hasNew: boolean) => void;
}

interface UseChatSocketReturn {
  socket: Socket | null;
}

export const useChatSocket = ({
  isOpen,
  currentUser,
  currentConversation,
  receiveMessage,
  updateFriendUnreadCount,
  isUserNearBottom,
  setHasNewMessages
}: UseChatSocketProps): UseChatSocketReturn => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const conversationRef = useRef(currentConversation);

  useEffect(() => {
    conversationRef.current = currentConversation;
  }, [currentConversation]);

  useEffect(() => {
    if (isOpen && !socket) {
      const newSocket = io(VITE_BASE_URL);
      setSocket(newSocket);

      newSocket.on('message', (message: Message) => {
        const currentConv = conversationRef.current;
        console.log('Received message via socket:' + JSON.stringify(message), currentConv);
        
        if (currentConv && message.conversationId === currentConv.id) {
          receiveMessage(message);
          // Mark that there are new messages if user is not at bottom
          if (!isUserNearBottom()) {
            setHasNewMessages(true);
          }
        } else {
          // Handle notifications for messages from other conversations
          // Move friend to top and show unread count badge
          const senderId = message.senderId;
          if (senderId && senderId !== currentUser?.id) {
            updateFriendUnreadCount(senderId, 1);
          }
        }
      });

      newSocket.on('connect', () => {
        console.log('Connected to chat server', currentUser?.id);
        if (currentUser?.id) {
          newSocket.emit('message', { "channel": "_own_", user: currentUser?.id });
        }
      });

      newSocket.on('disconnect', () => {
        console.log('Disconnected from chat server');
      });
    }

    return () => {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    };
  }, [isOpen, receiveMessage, isUserNearBottom, updateFriendUnreadCount, currentUser?.id]);

  return { socket };
};
