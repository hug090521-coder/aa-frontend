import { graphClient } from "@/services/graphql/graphqlClient";

import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { DELETE_NOTIFICATION, } from "./gql";
import { notificationManualsQueryKey } from "./notificationService";
import { countNotificationNewQueryKey } from "./userNotificationService";

export const deleteNotificationById = async (id: string) => {
    const response = await graphClient.request(DELETE_NOTIFICATION, {
        id,
    });
    return response;
};

export const useDeleteNotificationService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteNotificationById(id),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [notificationManualsQueryKey],
                refetchType: 'active',
            });
            queryClient.invalidateQueries({
                queryKey: [countNotificationNewQueryKey],
                refetchType: 'active',
            });
        },
    });
};