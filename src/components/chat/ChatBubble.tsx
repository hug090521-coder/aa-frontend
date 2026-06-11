import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/chat/ui/button';

interface ChatBubbleProps {
  onClick: () => void;
  hasNewMessages?: boolean;
  unreadCount?: number;
}

const ChatBubble: React.FC<ChatBubbleProps> = ({ 
  onClick, 
  hasNewMessages = false, 
  unreadCount = 0
}) => {
  const displayCount = unreadCount > 10 ? '10+' : unreadCount.toString();
  const showBadge = hasNewMessages || unreadCount > 0;
  
  return (
    <div className="fixed bottom-4 right-4 z-40">
      <Button
        onClick={onClick}
        className="h-14 w-14 rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg hover:shadow-xl transition-all duration-200 relative"
      >
        <MessageCircle size={24} className="text-white" />
        {showBadge && (
          <div className="absolute -top-1 -right-1 min-h-4 min-w-4 bg-red-500 rounded-full flex items-center justify-center px-1">
            <span className="text-xs text-white font-bold">
              {unreadCount > 0 ? displayCount : '!'}
            </span>
          </div>
        )}
      </Button>
    </div>
  );
};

export default ChatBubble;