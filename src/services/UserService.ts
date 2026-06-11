import { useQuery } from "@tanstack/react-query";

const VITE_BASE_URL = import.meta.env.VITE_BASE_URL;

export const agentAccessibleQueryKey = 'agentAccessible';

export const fetchUserOnlineList = async () => {
  const response = await fetch(`${VITE_BASE_URL}/api/user-presence/user-online`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Network response was not ok");
  }

  return response.json();
};

export const fetchAgentAccessible = async (userId: string) => {
  const response = await fetch(`${VITE_BASE_URL}/api/user-presence/agent-accessible/${userId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error("Network response was not ok");
  }

  return response.json();
}

export const useAgentAccessible = (userId: string, options?: any) => {
  return useQuery({
    queryKey: ['agentAccessibleQueryKey', userId],
    queryFn: () => fetchAgentAccessible(userId),
    enabled: options?.enabled ?? true,
  });
}
