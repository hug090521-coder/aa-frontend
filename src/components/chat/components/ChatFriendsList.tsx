import React from 'react';
import { ScrollArea } from '@/components/chat/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/chat/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/shadcn/tooltip';
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from '@/utils/avatar';
import { formatDatetimeAndHour } from '@/lib/utils';
import useTranslation from '@/utils/hooks/useTranslation';
import type { Friend } from '@/services/ChatService';

interface ChatFriendsListProps {
  friends: Friend[];
  loading: boolean;
  selectedFriend: Friend | null;
  onFriendSelect: (friend: Friend) => void;
}

const ChatFriendsList: React.FC<ChatFriendsListProps> = ({
  friends,
  loading,
  selectedFriend,
  onFriendSelect
}) => {
  const { t } = useTranslation();

  const getStatusText = (status?: string): string => {
    switch (status) {
      case 'online':
        return t('chat.status.online') || 'Online';
      case 'offline':
      default:
        return t('chat.status.offline') || 'Offline';
    }
  };

  const getDetailedStatusTooltip = (friend: Friend): string => {
    const statusText = getStatusText(friend.status);
    const userName = friend.name;
    
    if (friend.status === 'online') {
      return t('chat.tooltip.userOnline', { name: userName }) || `${userName} is online`;
    } else if (friend.status === 'offline' && friend.lastSeen) {
      const lastSeenText = formatDatetimeAndHour(friend.lastSeen);
      return t('chat.tooltip.userOfflineSince', { name: userName, time: lastSeenText }) || `${userName} was last seen ${lastSeenText}`;
    } else {
      return t('chat.tooltip.userStatus', { name: userName, status: statusText }) || `${userName} is ${statusText.toLowerCase()}`;
    }
  };

  return (
    <TooltipProvider>
      <div className="w-16 bg-gray-100 rounded-l-lg border-r border-gray-200 flex flex-col h-[75vh] min-h-[600px]">
      <div className="p-2 border-b border-gray-200">
        <div className="text-xs text-gray-600 text-center font-medium">
          {t('chat.teams')}
        </div>
      </div>
      
      <ScrollArea className="flex-1">
        {loading ? (
          <div className="p-2 text-center text-xs text-gray-500">
            {t('chat.loading')}
          </div>
        ) : !friends || friends.length === 0 ? (
          <div className="p-2 text-center text-xs text-gray-500">
            {t('chat.no_friends')}
          </div>
        ) : (
          <div className="p-2 space-y-3">
            {friends.map((friend) => (
              <div 
                key={friend.id} 
                className={`relative cursor-pointer hover:bg-gray-200 p-1 rounded ${
                  selectedFriend?.id === friend.id ? 'bg-blue-100' : ''
                }`}
                onClick={() => onFriendSelect(friend)}
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={friend.avatar} />
                  <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                    {getAvatarFallback(friend.name)}
                  </AvatarFallback>
                </Avatar>
                
                {/* Unread message badge - top right */}
                {friend.unreadCount != null && friend.unreadCount > 0 && (
                  <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold z-10">
                    {friend.unreadCount > 99 ? '99+' : friend.unreadCount}
                  </div>
                )}
                
                {/* Online status - bottom right */}
                <div className="absolute bottom-0 right-0">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className={`w-3 h-3 rounded-full border-2 border-white cursor-help transition-colors duration-300 ${
                        friend.status === 'online' ? 'bg-green-500 shadow-lg shadow-green-500/50 status-online' :
                        'bg-gray-400' // offline or undefined
                      }`} />
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs">
                      <p className="font-medium">{getDetailedStatusTooltip(friend)}</p>
                      {friend.status === 'online' && (
                        <p className="text-xs text-muted-foreground mt-1">
                          {t('chat.tooltip.availableToChat') || 'Available to chat'}
                        </p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
    </TooltipProvider>
  );
};

export default ChatFriendsList;
