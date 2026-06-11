import { graphClient } from "@/services/graphql/graphqlClient";
import { GET_GENESYS_STATUS_BY_USERID } from "./gql";
import { useQuery } from "@tanstack/react-query";

export const fetchGenesysByUserId = async () => {
  const response = await graphClient.request<{ getGenesysByUserId: string }>(
    GET_GENESYS_STATUS_BY_USERID
  );

  return response.getGenesysByUserId;
};

export const useGenesysStatusByUserId = () =>
  useQuery({
    queryKey: ["genesysStatus"],
    queryFn: () => fetchGenesysByUserId(),
    gcTime: 0,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
  } as const);
