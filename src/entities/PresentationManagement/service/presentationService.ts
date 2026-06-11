import { graphClient } from "@/services/graphql/graphqlClient"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { GET_SEAT_MAPS, REORDER_SEAT_MAPS } from "./gql"

const allSeatMaps = 'allSeatMaps'

export const getSeatMaps = async (branch?: string) => {
    const response = await graphClient.request<SeatMapResponse>(GET_SEAT_MAPS, { branch });
    return response.getSeatMaps
};

export const reorderSeatMaps = async (orderSeatMaps: OrderSeatMap[]) => {
    const response = await graphClient.request<string>(REORDER_SEAT_MAPS, { orderSeatMaps });
    return response
}

export const useGetSeatMaps = (branch?: string) => {
    return useQuery({
        queryKey: [allSeatMaps, branch],
        queryFn: () => getSeatMaps(branch),
        placeholderData: keepPreviousData,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    });
};

export const useReorderSeatMaps = () => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (orderSeatMaps: OrderSeatMap[]) => reorderSeatMaps(orderSeatMaps),
        onSettled: () => ([
            queryClient.invalidateQueries({
                queryKey: [allSeatMaps],
                refetchType: 'active',
            }),
        ])
    })
}
