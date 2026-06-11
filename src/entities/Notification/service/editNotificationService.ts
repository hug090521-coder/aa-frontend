import { graphClient } from "@/services/graphql/graphqlClient";
import type { EditNotificationFormState } from "../types";
import { EDIT_NOTIFICATION } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { notificationManualsQueryKey } from "./notificationService";

export const editNotification = async (body: EditNotificationFormState) => {
    const { id, title, message, recipientGroupIds } = body;
    const response = await graphClient.request<string>(
        EDIT_NOTIFICATION,
        {
            id, title, message, recipientGroupIds
        },
    );
    return response;
};

export const useEditNotificationService = (): UseMutationResult<
    unknown,
    unknown,
    EditNotificationFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => editNotification(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [notificationManualsQueryKey],
                refetchType: 'active',
            }),
    });
};