import { graphClient } from "@/services/graphql/graphqlClient"
import { GET_NODE_GROUP, } from "./gql"

import type { NodeGroupsResponse, } from "../types"
import { useQuery } from "@tanstack/react-query"


export const fetchNodeGroups = async () => {
    const response = await graphClient.request<NodeGroupsResponse>(
        GET_NODE_GROUP
    )
    return response.nodeGroups;
}

export const useNodeGroups = () => useQuery({
    queryKey: [],
    queryFn: () => fetchNodeGroups(),
    // placeholderData: keepPreviousData,
})