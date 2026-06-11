import React from 'react';
import { X, Search } from 'lucide-react';
import { Button } from '@/components/chat/ui/button';
import { Input } from '@/components/chat/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/chat/ui/avatar';
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from '@/utils/avatar';
import useTranslation from '@/utils/hooks/useTranslation';
import type { Friend } from '@/services/ChatService';

interface ChatGuestInfoBarProps {
  selectedFriend: Friend | null;
  isSearchOpen: boolean;
  searchQuery: string;
  searchResults: number[];
  currentSearchIndex: number;
  onSearchToggle: () => void;
  onSearchQueryChange: (query: string) => void;
  onSearchKeyPress: (e: React.KeyboardEvent) => void;
  onGoToNextResult: () => void;
  onGoToPreviousResult: () => void;
}

const ChatGuestInfoBar: React.FC<ChatGuestInfoBarProps> = ({
  selectedFriend,
  isSearchOpen,
  searchQuery,
  searchResults,
  currentSearchIndex,
  onSearchToggle,
  onSearchQueryChange,
  onSearchKeyPress,
  onGoToNextResult,
  onGoToPreviousResult
}) => {
  const { t } = useTranslation();

  return (
    <div className="relative flex items-center justify-between p-2 border-b border-gray-200 bg-gray-50">
      {/* Search Overlay */}
      {isSearchOpen && (
        <div className="absolute inset-0 bg-white border-b border-gray-200 z-10 flex items-center px-2 gap-2">
          <div className="flex-1 flex items-center gap-2">
            <Input
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              onKeyDown={onSearchKeyPress}
              placeholder={t('chat.search_messages')}
              className="h-8 text-sm"
              autoFocus
            />
            {searchResults.length > 0 && (
              <div className="flex items-center gap-1 text-xs text-gray-600">
                <span>{currentSearchIndex + 1}/{searchResults.length}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={onGoToPreviousResult}
                  disabled={searchResults.length === 0}
                >
                  ↑
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={onGoToNextResult}
                  disabled={searchResults.length === 0}
                >
                  ↓
                </Button>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 hover:bg-gray-200"
            onClick={onSearchToggle}
          >
            <X size={16} className="text-gray-600" />
          </Button>
        </div>
      )}
      
      {/* Normal Guest Info */}
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8">
          <AvatarImage src={selectedFriend?.avatar} />
          <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
            {selectedFriend ? getAvatarFallback(selectedFriend.name) : 'G'}
          </AvatarFallback>
        </Avatar>
        <span className="text-sm font-medium text-gray-700">
          {selectedFriend ? selectedFriend.name : 'ゲスト'}
        </span>
        {selectedFriend && (
          <span className={`text-xs px-2 py-1 rounded-full ${
            selectedFriend.isOnline 
              ? 'bg-green-100 text-green-800' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            {selectedFriend.isOnline ? t('chat.online') : t('chat.offline')}
          </span>
        )}
      </div>
      <Button 
        variant="ghost" 
        size="sm" 
        className="h-8 w-8 p-0 hover:bg-gray-200"
        onClick={onSearchToggle}
      >
        <Search size={18} className="text-gray-600" />
      </Button>
    </div>
  );
};

export default ChatGuestInfoBar;
