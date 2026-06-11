import { create } from 'zustand';

interface ChatWidgetState {
  isOpen: boolean;
  selectedFriendId: string | null;
  selectedFriendName: string | null;
  selectedFriendAvatar: string | null;
}

interface ChatWidgetActions {
  openChat: () => void;
  closeChat: () => void;
  toggleChat: () => void;
  openChatWithFriend: (friendId: string, friendName: string, friendAvatar: string) => void;
  clearSelectedFriend: () => void;
  setSelectedFriend: (friendId: string, friendName: string, friendAvatar: string) => void;
}

type ChatWidgetStore = ChatWidgetState & ChatWidgetActions;

export const useChatWidgetStore = create<ChatWidgetStore>((set, get) => ({
  // State
  isOpen: false,
  selectedFriendId: null,
  selectedFriendName: null,
  selectedFriendAvatar: null,

  // Actions
  openChat: () => set({ isOpen: true }),
  
  closeChat: () => set({ 
    isOpen: false,
    // Optionally clear selected friend when closing
    // selectedFriendId: null,
    // selectedFriendName: null,
    // selectedFriendAvatar: null,
  }),
  
  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
  
  openChatWithFriend: (friendId: string, friendName: string, friendAvatar: string) => {
    set({
      isOpen: true,
      selectedFriendId: friendId,
      selectedFriendName: friendName,
      selectedFriendAvatar: friendAvatar,
    });
  },
  
  clearSelectedFriend: () => set({
    selectedFriendId: null,
    selectedFriendName: null,
    selectedFriendAvatar: null,
  }),
  
  setSelectedFriend: (friendId: string, friendName: string, friendAvatar: string) => set({
    selectedFriendId: friendId,
    selectedFriendName: friendName,
    selectedFriendAvatar: friendAvatar,
  }),
}));
