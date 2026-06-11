import { graphClient } from "@/services/graphql/graphqlClient";
import { useQuery } from "@tanstack/react-query";
import { GET_CALL_LIST } from "./gql";
import { CALL_STATUS } from "@/entities/CallHistory/types";

export const useCallListByPageAndLimit = (
  agentName: string,
  activePage: number,
  limit: number,
  isSpecialTracking: boolean,
  orderBy: {
    tag?: string;
    createdAt?: string;
    title?: string;
    priority?: string;
  },
  groupId?: string,
) =>
  useQuery({
    queryKey: [agentName, activePage, limit, isSpecialTracking, orderBy, groupId],
    queryFn: () =>
      fetchCallListByPageAndLimit(
        agentName,
        activePage,
        limit,
        isSpecialTracking,
        orderBy,
        groupId
      ),
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchOnMount: true,
  });

export const fetchCallListByPageAndLimit = async (
  agentName: string,
  activePage: number,
  limit: number,
  isSpecialTracking: boolean,
  orderBy?: {
    tag?: string;
    createdAt?: string;
    agentName?: string;
    priority?: string;
  },
  groupId?: string,
) => {
  const response = await graphClient.request<any>(GET_CALL_LIST, {
    agentName,
    page: activePage,
    limit,
    specialTracking: isSpecialTracking,
    status: CALL_STATUS.IN_CALL,
    groupId
  });
  return response.calls;
};
