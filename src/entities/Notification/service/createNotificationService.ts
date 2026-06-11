import { graphClient } from "@/services/graphql/graphqlClient";
import type { CreateNotificationFormState } from "../types";
import { CREATE_NEW_NOTIFICATION } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { notificationManualsQueryKey } from "./notificationService";
import { countNotificationNewQueryKey } from "./userNotificationService";

export const createNotification = async (body: CreateNotificationFormState) => {
    const { title, message, recipientGroupIds } = body;
    const response = await graphClient.request<string>(
        CREATE_NEW_NOTIFICATION,
        {
            title, message, recipientGroupIds
        },
    );
    return response;
};

export const useCreateNotificationService = (): UseMutationResult<
    unknown,
    unknown,
    CreateNotificationFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createNotification(body),
        onSettled: () => ([
            queryClient.invalidateQueries({
                queryKey: [notificationManualsQueryKey],
                refetchType: 'active',
            }),
            queryClient.invalidateQueries({
                queryKey: [countNotificationNewQueryKey],
                refetchType: 'active',
            }),
        ])
    });
};