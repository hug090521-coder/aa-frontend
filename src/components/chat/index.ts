// Main components
export { default as ChatWidgetWithService } from './ChatWidgetWithService';

// Sub-components
export { default as ChatFriendsList } from './components/ChatFriendsList';
export { default as ChatHeader } from './components/ChatHeader';
export { default as ChatGuestInfoBar } from './components/ChatGuestInfoBar';
export { default as ChatMessage } from './components/ChatMessage';
export { default as ChatMessagesList } from './components/ChatMessagesList';
export { default as ChatMessageInput } from './components/ChatMessageInput';
export { default as ScrollToBottomButton } from './components/ScrollToBottomButton';

// Custom hooks
export { useMessageSearch } from './hooks/useMessageSearch';
export { useChatSocket } from './hooks/useChatSocket';
export { useScrollToBottom } from './hooks/useScrollToBottom';
