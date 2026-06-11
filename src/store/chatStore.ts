import { create } from "zustand";
import { persist } from "zustand/middleware";

type ChatState = {
  agentId: string;
  agentName: string;
  avatarUrl: string;
  setAgentInfo: (agentId: string, agentName: string, avatarUrl: string) => void;
};

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      agentId: "",
      agentName: "",
      avatarUrl: "",
      setAgentInfo: (agentId, agentName, avatarUrl) =>
        set({ agentId, agentName, avatarUrl }),
    }),
    {
      name: "chat",
    }
  )
);
