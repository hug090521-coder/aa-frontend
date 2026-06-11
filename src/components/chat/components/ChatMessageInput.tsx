import React from 'react';
import { Button } from '@/components/chat/ui/button';
import { Input } from '@/components/chat/ui/input';
import useTranslation from '@/utils/hooks/useTranslation';
import type { Friend } from '@/services/ChatService';

interface ChatMessageInputProps {
  newMessage: string;
  selectedFriend: Friend | null;
  onMessageChange: (message: string) => void;
  onSendMessage: () => void;
  onKeyPress: (e: React.KeyboardEvent) => void;
}

const ChatMessageInput: React.FC<ChatMessageInputProps> = ({
  newMessage,
  selectedFriend,
  onMessageChange,
  onSendMessage,
  onKeyPress
}) => {
  const { t } = useTranslation();

  return (
    <div className="border-t border-gray-200 p-3">
      <div className="flex gap-2">
        <Input
          value={newMessage}
          onChange={(e) => onMessageChange(e.target.value)}
          onKeyPress={onKeyPress}
          placeholder={
            selectedFriend 
              ? t('chat.message_placeholder', { name: selectedFriend.name }) 
              : t('chat.consultation_placeholder')
          }
          className="flex-1"
          disabled={!selectedFriend}
        />
        <Button 
          onClick={onSendMessage}
          disabled={!newMessage.trim() || !selectedFriend}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {t("chat.send")}
        </Button>
      </div>
    </div>
  );
};

export default ChatMessageInput;
