import { graphClient } from "@/services/graphql/graphqlClient";
import {
  FETCH_LAST_CALL_BY_AGENT,
  GET_GROUP_BY_USER,
  GET_INCALL_LIST,
  GET_MANAGED_USER,
  UPDATE_SPECIAL_TRACKING,
} from "./gql";

import {
  useMutation,
  type UseMutationResult,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const getIncallListQueryKey = "getIncallList";
const getUserGroupByUserQueryKey = "getUserGroupByUser";
const getManagedUserQueryKey = "getManagedUser";

export const getIncallList = async (
  agentName?: string,
  groupId?: string
): Promise<{ results: TCall[] }> => {
  const response = await graphClient.request<any>(GET_INCALL_LIST, {
    agentName,
    groupId,
  });
  return response.calls;
};

export const useIncallList = (agentName?: string, groupId?: string) =>
  useQuery({
    queryKey: [getIncallListQueryKey, agentName, groupId],
    queryFn: () => getIncallList(agentName, groupId),
    gcTime: 0,
    staleTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  } as const);

export const fetchUserGroupByUser = async (status?: string) => {
  const response = await graphClient.request<TUserGroupResponse>(
    GET_GROUP_BY_USER,
    { status }
  );
  return response.userOnGroupByUser;
};

/**
 * Lấy nhóm user đang quản lý
 */
export const useUserGroupByUser = (status?: string) =>
  useQuery({
    queryKey: [getUserGroupByUserQueryKey],
    queryFn: () =>
      fetchUserGroupByUser(status),
    staleTime: 60 * 60 * 1000,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: true,
  });

export const fetchManagedUser = async () => {
  const response = await graphClient.request<{ userManaged: User[] }>(
    GET_MANAGED_USER
  );
  return response.userManaged;
};

export const fetchLastCallByAgent = async (userIds: string[]) => {
  const response = await graphClient.request<{ lastCalls: TCall[] }>(
    FETCH_LAST_CALL_BY_AGENT,
    {
      ids: userIds,
    }
  );
  return response.lastCalls;
};

export const useManagedUser = () =>
  useQuery({
    queryKey: [getManagedUserQueryKey],
    queryFn: () =>
      fetchManagedUser(),
    staleTime: 0,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchOnMount: true,
  });

export const updateSeat = async (body: TUpdateSpecialTracking) => {
  const response = await graphClient.request<{
    updateUserSpecialTracking: string;
  }>(UPDATE_SPECIAL_TRACKING, body);
  return response?.updateUserSpecialTracking === "success";
};

export const useUpdateSpecialTracking = (): UseMutationResult<
  boolean,
  Error,
  TUpdateSpecialTracking
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (body) => updateSeat(body),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: [getManagedUserQueryKey],
        refetchType: "active",
      });
    },
  });
};
