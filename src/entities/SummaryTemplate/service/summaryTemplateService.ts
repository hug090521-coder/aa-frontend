import { graphClient } from "@/services/graphql/graphqlClient"
import {
    CREATE_NEW_SUMMARY_TEMPLATE,
    DELETE_SUMMARY_TEMPLATE,
    DUPLICATE_SUMMARY_TEMPLATE,
    GET_SUMMARY_TEMPLATES_BY_PAGE,
    GET_SUMMARY_TEMPLATES_COMBOBOX,
    SET_DEFAULT_SUMMARY_TEMPLATE,
    UPDATE_SUMMARY_TEMPLATE,
    UPDATE_SUMMARY_TEMPLATE_ACTIVE,
} from "./gql"
import type {
    CreateSummaryTemplateFormState,
    CreateSummaryTemplateResponse,
    DuplicateSummaryTemplateResponse,
    DuplicateSummaryTemplateState,
    SetDefaultSummaryTemplateResponse,
    SetDefaultSummaryTemplateState,
    SummaryTemplatesComboboxResponse,
    SummaryTemplatesResponse,
    UpdateSummaryTemplateActiveResponse,
    UpdateSummaryTemplateActiveState,
    UpdateSummaryTemplateFormState,
    UpdateSummaryTemplateResponse
} from "../types"
import { keepPreviousData, useMutation, type UseMutationResult, useQuery, useQueryClient } from "@tanstack/react-query"

export const summaryTemplatesQueryKey = 'summaryTemplates';


export const fetchSummaryTemplatesByPage = async (
    page: number,
    limit: number,
    createdAtFrom?: number | null,
    createdAtTo?: number | null,
    name?: string,
    directions?: string[],
    orderBy?: { field: string; direction: "asc" | "desc" } | null

) => {
    const response = await graphClient.request<SummaryTemplatesResponse>(
        GET_SUMMARY_TEMPLATES_BY_PAGE,
        { page, limit, createdAtFrom, createdAtTo, name, directions, orderBy }
    )
    return response.summaryTemplates;
}

export const createSummaryTemplate = async (body: CreateSummaryTemplateFormState) => {
    const response = await graphClient.request<CreateSummaryTemplateResponse>(
        CREATE_NEW_SUMMARY_TEMPLATE,
        {
            data: body
        },
    );
    return response.createSummaryTemplate;
};

export const updateSummaryTemplate = async (body: UpdateSummaryTemplateFormState) => {
    const response = await graphClient.request<UpdateSummaryTemplateResponse>(
        UPDATE_SUMMARY_TEMPLATE,
        {
            data: body
        },
    );
    return response.updateSummaryTemplate;
};

export const updateSummaryTemplateActive = async (body: UpdateSummaryTemplateActiveState) => {
    const response = await graphClient.request<UpdateSummaryTemplateActiveResponse>(
        UPDATE_SUMMARY_TEMPLATE_ACTIVE,
        {
            ...body
        },
    );
    return response.updateSummaryTemplateActive;
};

export const setDefaultSummaryTemplate = async (body: SetDefaultSummaryTemplateState) => {
    const response = await graphClient.request<SetDefaultSummaryTemplateResponse>(
        SET_DEFAULT_SUMMARY_TEMPLATE,
        {
            ...body
        },
    );
    return response.setDefaultSummaryTemplate;
};

export const duplicateSummaryTemplate = async (body: DuplicateSummaryTemplateState) => {
    const response = await graphClient.request<DuplicateSummaryTemplateResponse>(
        DUPLICATE_SUMMARY_TEMPLATE,
        {
            data: body
        },
    );
    return response.duplicateSummaryTemplate;
};

export const useSummaryTemplatesByPage = (
    page: number,
    limit: number,
    from?: number | null,
    to?: number | null,
    name?: string,
    directions?: string[],
    orderBy?: { field: string; direction: "asc" | "desc" } | null

) => useQuery({
    queryKey: [summaryTemplatesQueryKey, page, limit, from, to, name, directions, orderBy],
    queryFn: () => fetchSummaryTemplatesByPage(page, limit, from, to, name, directions, orderBy),
    placeholderData: keepPreviousData,
})

export const useCreateSummaryTemplateService = (): UseMutationResult<
    unknown,
    unknown,
    CreateSummaryTemplateFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => createSummaryTemplate(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [summaryTemplatesQueryKey],
                refetchType: 'active',
            }),
    });
};

export const useUpdateSummaryTemplateService = (): UseMutationResult<
    unknown,
    unknown,
    UpdateSummaryTemplateFormState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => updateSummaryTemplate(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [summaryTemplatesQueryKey],
                refetchType: 'active',
            }),
    });
};

export const useUpdateSummaryTemplateActiveService = (): UseMutationResult<
    unknown,
    unknown,
    UpdateSummaryTemplateActiveState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => updateSummaryTemplateActive(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [summaryTemplatesQueryKey],
                refetchType: 'active',
            }),
    });
};

export const useSetDefaultSummaryTemplateService = (): UseMutationResult<
    unknown,
    unknown,
    SetDefaultSummaryTemplateState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => setDefaultSummaryTemplate(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [summaryTemplatesQueryKey],
                refetchType: 'active',
            }),
    });
};

export const useDuplicateSummaryTemplateService = (): UseMutationResult<
    unknown,
    unknown,
    DuplicateSummaryTemplateState
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (body) => duplicateSummaryTemplate(body),
        onSettled: () =>
            queryClient.invalidateQueries({
                queryKey: [summaryTemplatesQueryKey],
                refetchType: 'active',
            }),
    });
};


export const deleteSummaryTemplateById = async (id: string) => {
    const response = await graphClient.request(DELETE_SUMMARY_TEMPLATE, {
        id,
    });
    return response;
};

export const useDeleteSummaryTemplateService = (): UseMutationResult<
    unknown,
    unknown,
    string
> => {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (id) => deleteSummaryTemplateById(id),
        onSettled: () => {
            queryClient.invalidateQueries({
                queryKey: [summaryTemplatesQueryKey],
                refetchType: 'active',
            });
        },
    });
};


export const fetchSummaryTemplatesCombobox = async (direction: string) => {
    const response = await graphClient.request<SummaryTemplatesComboboxResponse>(
        GET_SUMMARY_TEMPLATES_COMBOBOX,
        { direction }
    )
    return response.summaryTemplatesCombobox;
}
export const useSummaryTemplatesCombobox = (direction: string) => useQuery({
    queryKey: [summaryTemplatesQueryKey, direction],
    queryFn: () => fetchSummaryTemplatesCombobox(direction),
    placeholderData: keepPreviousData,
})