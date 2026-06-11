import React from 'react';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/chat/ui/button';

interface ScrollToBottomButtonProps {
  showScrollToBottom: boolean;
  onScrollToBottom: () => void;
}

const ScrollToBottomButton: React.FC<ScrollToBottomButtonProps> = ({
  showScrollToBottom,
  onScrollToBottom
}) => {
  if (!showScrollToBottom) return null;

  return (
    <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 z-20">
      <Button
        onClick={onScrollToBottom}
        size="sm"
        className="h-8 w-8 p-0 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg border border-gray-200"
        title="Scroll to bottom"
      >
        <ChevronDown size={16} />
      </Button>
    </div>
  );
};

export default ScrollToBottomButton;
