import { graphClient } from "@/services/graphql/graphqlClient";
import { keepPreviousData, useMutation, useQuery, useQueryClient, type UseMutationOptions, type UseMutationResult } from "@tanstack/react-query";
import { CREATE_AI_GUIDANCE, DELETE_AI_GUIDANCE, DUPLICATE_AI_GUIDANCE, EDIT_AI_GUIDANCE, GET_AI_GUIDANCES_ACTIVE, GET_AI_GUIDANCES_BY_PAGE, UPDATE_AI_GUIDANCE_ACTIVE } from "./gql";

const aiGuidancesByPage = 'aiGuidancesByPage'
const allAiGuidancesActive = 'allAiGuidancesActive'

const createAGuidance = async (data: Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">) =>
    (await graphClient.request<{ createAIGuidance: AiGuidance }>(CREATE_AI_GUIDANCE, { data })).createAIGuidance;

export const getAiGuidancesByPage = async (page: number, limit: number, createdAtFrom?: number | null,
    createdAtTo?: number | null, name?: string | null) => (await graphClient.request<AiGuidanceResponse>(GET_AI_GUIDANCES_BY_PAGE, { page, limit, createdAtFrom, createdAtTo, name })).getAIGuidancesByPage;

const updateAiGuidance = async (data: Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">) =>
    (await graphClient.request<{ updateAiGuidanceById: AiGuidance }>(EDIT_AI_GUIDANCE, { data })).updateAiGuidanceById

export const deleteAiGuidanceById = async (id: string) => await graphClient.request(DELETE_AI_GUIDANCE, { id })

export const updateAiGuidanceActive = async (body: UpdateAiGuidanceActiveState) => {
    const response = await graphClient.request<UpdateAiGuidanceActiveResponse>(
        UPDATE_AI_GUIDANCE_ACTIVE,
        {
            ...body
        },
    );
    return response.updateAiGuidanceActive;
};

export const getAiGuidancesActive = async () => {
    return (await graphClient.request<{ getAllAiGuidancesActive: AiGuidance[] }>(GET_AI_GUIDANCES_ACTIVE)).getAllAiGuidancesActive;
}

export const duplicateAiGuidanceModal = async (data: Pick<AiGuidance, 'id' | 'name'>) => {
    return await graphClient.request<string>(DUPLICATE_AI_GUIDANCE, { data })
}

export const useCreateAiGuidance = (
    options?: UseMutationOptions<AiGuidance, unknown, Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">, unknown>
): UseMutationResult<AiGuidance, unknown, Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">, unknown> =>
    useMutation({
        mutationFn: (data: Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">) => createAGuidance(data),
        ...options,
    });


export const useGetAiGuidancesByPage = (
    page: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    name?: string | null
) => {
    return useQuery({
        queryKey: [aiGuidancesByPage, page, limit, from, to, name],
        queryFn: () => getAiGuidancesByPage(page, limit, from, to, name),
        placeholderData: keepPreviousData,
    });
};


export const useDeleteAiGuidance = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteAiGuidanceById(id),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [aiGuidancesByPage]
            });
        },
    });
}

export const useUpdateAiGuidanceById = (
    options?: UseMutationOptions<AiGuidance, unknown, Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">, unknown>
): UseMutationResult<AiGuidance, unknown, Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">, unknown> => useMutation({
    mutationFn: (data: Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">) => updateAiGuidance(data),
    ...options,
});

export const useUpdateAiGuidanceActive = (): UseMutationResult<
    unknown,
    unknown,
    UpdateAiGuidanceActiveState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => updateAiGuidanceActive(body),
        onSettled: () => Promise.all([
            queryClient.invalidateQueries({
                queryKey: [aiGuidancesByPage],
                refetchType: 'active',
            }),
            queryClient.invalidateQueries({
                queryKey: [allAiGuidancesActive],
                refetchType: 'active',
            })
        ])
    });
};

export const useGetAllAiGuidancesActive = () => {
    return useQuery({
        queryKey: [allAiGuidancesActive],
        queryFn: () => getAiGuidancesActive(),
        placeholderData: keepPreviousData,
    });
};

export const useDuplicateAiGuidance = (
    options?: UseMutationOptions<string, unknown, Pick<AiGuidance, "id" | "name">, unknown>
) => {
    return useMutation({
        mutationFn: (data: Pick<AiGuidance, 'id' | 'name'>) => duplicateAiGuidanceModal(data),
        ...options
    })
}