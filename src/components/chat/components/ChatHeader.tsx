import React from 'react';
import { X, MessageCircle } from 'lucide-react';
import { Button } from '@/components/chat/ui/button';
import useTranslation from '@/utils/hooks/useTranslation';

interface ChatHeaderProps {
  onClose: () => void;
  error?: string | null;
  onClearError?: () => void;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({ 
  onClose, 
  error, 
  onClearError 
}) => {
  const { t } = useTranslation();

  return (
    <>
      {/* Error Display */}
      {error && (
        <div className="absolute top-0 left-0 right-0 bg-red-500 text-white p-2 text-sm rounded-t-lg">
          {error}
          <button 
            onClick={onClearError}
            className="float-right text-white hover:text-gray-200"
          >
            ×
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-blue-600 text-white rounded-tr-lg">
        <div className="flex items-center gap-2">
          <MessageCircle size={20} />
          <span className="font-medium">
            {t('chat.live_chat')}
          </span>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          className="h-8 w-8 p-0 hover:bg-blue-700 text-white" 
          onClick={onClose}
        >
          <X size={18} />
        </Button>
      </div>
    </>
  );
};

export default ChatHeader;
