import { graphClient } from "@/services/graphql/graphqlClient";
import { GET_CHAT_BY_AGENT_ID } from "./gql";
import { useQuery } from "@tanstack/react-query";
import type { TChatMessage } from "../types/chat.type";

const conversationHistoryKey = "conversationHistory";

const fetchConversationHistory = async (
  userIds: string[],
  from: Date,
  to: Date,
  orderBy: "desc" | "asc"
) => {
  try {
    const response = await graphClient.request<{ conversationHistory: TChatMessage[] }>(
      GET_CHAT_BY_AGENT_ID,
      {
        userIds,
        from: from.toISOString(),
        to: to.toISOString(),
        orderBy,
      }
    );

    return response.conversationHistory;
  } catch (err) {
    console.error("Lỗi khi gọi conversation API:", err);
    return [];
  }
};

export const useConversationHistory = (
  userIds: string[],
  from: Date,
  to: Date,
  orderBy: "desc" | "asc"
) => {
  return useQuery({
    queryKey: [conversationHistoryKey, userIds, from, to, orderBy],
    queryFn: () => fetchConversationHistory(userIds, from, to, orderBy),
    enabled: !!userIds && !!from && !!to,
  });
};
