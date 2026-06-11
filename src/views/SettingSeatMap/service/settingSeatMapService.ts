import { graphClient } from "@/services/graphql/graphqlClient";
import {
  GET_SEAT_MAPS_BY_PAGE,
  UPDATE_SEAT_MAP,
  CREATE_SEAT_MAP,
  GET_ALL_FLOORS,
  GET_ALL_BRANCHES,
  DELETE_SEAT_MAP,
  GET_AGENTS_GROUP_BY_BRANCH,
} from "./gql";
import type { UseMutationResult, UseMutationOptions } from "@tanstack/react-query";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const seatMapsByPage = "seatMapsByPage";
export const allBranches = "allBranches";
export const allFloors = "allFloors";
export const seatMap = "seatMap";
export const allAgentInBranch = "allAgentInBranch";

export const createSeatMap = async (data: Partial<SeatMap>) => {
  const response = await graphClient.request<string>(CREATE_SEAT_MAP, { data })
  return response;
}

export const updateSeatMap = async (data: Partial<SeatMap>) => {
  const response = await graphClient.request<string>(UPDATE_SEAT_MAP, { data })
  return response;
}

export const useCreateSeatMap = (
  options?: UseMutationOptions<
    string,
    unknown,
    Partial<SeatMap>,
    unknown
  >
): UseMutationResult<
  string,
  unknown,
  Partial<SeatMap>
> => {
  return useMutation({
    mutationFn: (data: Partial<SeatMap>) => createSeatMap(data),
    ...options
  });
};

export const useUpdateSeatMap = (
  options?: UseMutationOptions<
    string,
    unknown,
    Partial<SeatMap>,
    unknown
  >
): UseMutationResult<
  string,
  unknown,
  Partial<SeatMap>
> => {
  return useMutation({
    mutationFn: (data: Partial<SeatMap>) => updateSeatMap(data),
    ...options
  });
};

export const getSeatMapsByPage = async (
  page: number,
  limit: number,
  createdAtFrom?: number | null,
  createdAtTo?: number | null,
  name?: string | null,
  branch?: string | null,
) => {
  const response = await graphClient.request<SeatMapsByPageResponse>(GET_SEAT_MAPS_BY_PAGE, { page, limit, createdAtFrom, createdAtTo, name, branch });
  return response.getSeatMapsByPage;
};

export const getAllBranches = async () => {
  const response = await graphClient.request<{ getAllBranches: {branch: string, usersByExtension: User[]}[] }>(GET_ALL_BRANCHES);
  return response.getAllBranches;
};

const getAllAgentsGroupByBranch = async () => {
  const response = await graphClient.request<{ getAllAgentGroupByBranch: {branch: string, seats: {extension: string, id: string, code: string}[], usersByExtension: User[]}[] }>(GET_AGENTS_GROUP_BY_BRANCH);
  return response.getAllAgentGroupByBranch;
}

export const getAllFloors = async () => {
  const response = await graphClient.request<{ getAllFloors: Pick<SeatMap, 'floor'>[] }>(GET_ALL_FLOORS);
  return response.getAllFloors;
};

export const deleteSeatMapById = async (id: string) => await graphClient.request(DELETE_SEAT_MAP, { id })

export const useGetSeatMapsByPage = (
  page: number,
  limit: number,
  from?: number | null,
  to?: number | null,
  name?: string | null,
  branch?: string | null,
) => {
  return useQuery({
    queryKey: [seatMapsByPage, page, limit, from, to, name, branch],
    queryFn: () => getSeatMapsByPage(page, limit, from, to, name, branch),
    placeholderData: keepPreviousData,
  });
};

export const useGetAllBranches = () => {
  return useQuery({
    queryKey: [allBranches],
    queryFn: getAllBranches,
    placeholderData: keepPreviousData,
  });
};

export const useGetAllAgentGroupByBranch = () => {
  return useQuery({
    queryKey: [allAgentInBranch],
    queryFn: getAllAgentsGroupByBranch,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    refetchOnMount: true
  });
};

export const useGetAllFloors = () => {
  return useQuery({
    queryKey: [allFloors],
    queryFn: getAllFloors,
    placeholderData: keepPreviousData,
  });
};


export const useDeleteSeatMap = (): UseMutationResult<
  unknown,
  unknown,
  string
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => deleteSeatMapById(id),
    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: [seatMapsByPage],
        refetchType: 'active',
      });
    },
  });
}