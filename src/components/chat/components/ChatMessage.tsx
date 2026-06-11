import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/chat/ui/avatar';
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from '@/utils/avatar';
import { formatDatetimeAndHour } from '@/lib/utils';
import type { Message, Friend } from '@/services/ChatService';
import type { User } from '@/@types/users';
import { linkifyText } from '@/helpers/linkify';

interface ChatMessageProps {
  message: Message;
  currentUser: User | null;
  selectedFriend: Friend | null;
  searchRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  index: number;
}

const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  currentUser,
  selectedFriend,
  searchRefs,
  index
}) => {
  return (
    <div 
      key={message.id} 
      ref={(el) => { searchRefs.current[index] = el; }}
      className={`flex items-start gap-3 ${message.sender === 'user' ? 'flex-row-reverse' : ''} transition-colors duration-500`}
    >
      <div className="relative">
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarImage src={message.avatar} />
          <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
            {message.sender === 'user' 
              ? getAvatarFallback(`${currentUser?.firstName} ${currentUser?.lastName}`) 
              : getAvatarFallback(selectedFriend?.name ?? 'N O')
            }
          </AvatarFallback>
        </Avatar>
        
        {/* Show online status only for friend messages */}
        {message.sender === 'friend' && selectedFriend && (
          <div className="absolute bottom-0 right-0">
            <div className={`w-2 h-2 rounded-full border border-white ${
              selectedFriend.status === 'online' ? 'bg-green-500' :
              selectedFriend.status === 'away' ? 'bg-yellow-500' :
              selectedFriend.status === 'busy' ? 'bg-red-500' :
              'bg-gray-400' // offline or undefined
            }`} />
          </div>
        )}
      </div>
      <div className={`flex-1 ${message.sender === 'user' ? 'text-right' : ''}`}>
        <div className={`rounded-lg p-3 max-w-[75%] w-fit ${
          message.sender === 'user' 
            ? 'bg-blue-500 text-white ml-auto' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          <p className="text-sm leading-relaxed break-words">{linkifyText(message.text)}</p>
        </div>
        <p className="text-xs text-gray-500 mt-1">
          {formatDatetimeAndHour(message.timestamp)}
        </p>
      </div>
    </div>
  );
};

export default ChatMessage;
