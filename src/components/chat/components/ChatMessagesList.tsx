import React from 'react';
import useTranslation from '@/utils/hooks/useTranslation';
import ChatMessage from './ChatMessage';
import type { Message, Friend } from '@/services/ChatService';
import type { User } from '@/@types/users';

interface ChatMessagesListProps {
  messages: Message[];
  currentUser: User | null;
  selectedFriend: Friend | null;
  conversationLoading: boolean;
  loadingMoreMessages: boolean;
  hasMoreMessages: boolean;
  searchRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  messagesEndRef: React.RefObject<HTMLDivElement>;
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  scrollAreaRef: React.RefObject<HTMLDivElement>;
}

const ChatMessagesList: React.FC<ChatMessagesListProps> = ({
  messages,
  currentUser,
  selectedFriend,
  conversationLoading,
  loadingMoreMessages,
  hasMoreMessages,
  searchRefs,
  messagesEndRef,
  onScroll,
  scrollAreaRef
}) => {
  const { t } = useTranslation();

  return (
    <div className="flex-1 overflow-hidden">
      <div 
        className="h-full overflow-y-auto p-3 scroll-smooth scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
        onScroll={onScroll}
        ref={scrollAreaRef}
        style={{
          scrollbarWidth: 'thin',
          scrollbarColor: '#cbd5e1 #f1f5f9'
        }}
      >
        <div className="space-y-4">
          {loadingMoreMessages && (
            <div className="text-center text-gray-500 text-sm py-2 border-b border-gray-200">
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-500"></div>
                {t('chat.loading_previous_messages')}
              </div>
            </div>
          )}
          {conversationLoading ? (
            <div className="text-center text-gray-500 text-sm">
              {t('chat.loading_conversation')}
            </div>
          ) : messages.length === 0 && selectedFriend && !loadingMoreMessages && (
            <div className="text-center text-gray-500 text-sm" dangerouslySetInnerHTML={{__html: t('chat.start_conversation', { name: selectedFriend.name })}}/>
          )}
          {!hasMoreMessages && messages.length > 0 && (
            <div className="text-center text-gray-400 text-xs py-2 border-b border-gray-200">
              {t('chat.beginning_of_conversation')}
            </div>
          )}
          {!conversationLoading && messages.map((message, index) => (
            <ChatMessage
              key={message.id}
              message={message}
              currentUser={currentUser}
              selectedFriend={selectedFriend}
              searchRefs={searchRefs}
              index={index}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>
    </div>
  );
};

export default ChatMessagesList;
