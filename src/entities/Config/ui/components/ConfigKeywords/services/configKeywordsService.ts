import { graphClient } from "@/services/graphql/graphqlClient";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
} from "@tanstack/react-query";
import {
  CHECK_EXIST_ALERTS_KEYWORDS,
  CREATE_ALERTS_KEYWORDS,
  DELETE_ALERTS_KEYWORDS,
  GET_ALERTS_KEYWORDS,
  UPDATE_ALERTS_KEYWORDS,
} from "./gql";

export const configKeywordsPageAndLimitQueryKey = "configKeywordsPage";

export const fetchConfigKeywordsByPageAndLimit = async (
  page: number,
  limit: number,
  from?: number | null,
  to?: number | null,
  text?: string | null,
  color?: string[] | null,
  speaker?: string[] | null,
  orderBy?: { field: string; direction: "asc" | "desc" } | null
) => {
  const response = await graphClient.request<AlertKeywordResponse>(
    GET_ALERTS_KEYWORDS,
    { page, limit, from, to, text, color, speaker, orderBy }
  );

  return response.alertKeywords;
};

export const useConfigKeywordsByPageAndLimit = (
  page: number,
  limit: number,
  from?: number | null,
  to?: number | null,
  text?: string,
  color?: string[],
  speaker?: string[],
  orderBy?: { field: string; direction: "asc" | "desc" } | null
) =>
  useQuery({
    queryKey: [
      configKeywordsPageAndLimitQueryKey,
      page,
      limit,
      from,
      to,
      text,
      color,
      speaker,
      orderBy,
    ],
    queryFn: () =>
      fetchConfigKeywordsByPageAndLimit(
        page,
        limit,
        from,
        to,
        text,
        color,
        speaker,
        orderBy
      ),
    placeholderData: keepPreviousData,
  });

export const checkExistingAlertKeywords = async (data: CreateAlertKeyword) => {
  const response = await graphClient.request<{
    checkExistingAlertKeywords: AlertKeyword[];
  }>(CHECK_EXIST_ALERTS_KEYWORDS, data);
  console.log("check existing: ", response);

  return response.checkExistingAlertKeywords;
};

export const createAlertKeyword = async (data: CreateAlertKeyword) => {
  const response = await graphClient.request<CreateAlertKeywordResponse>(
    CREATE_ALERTS_KEYWORDS,
    data
  );
  return response.createAlertKeyword;
};

export const useCreateAlertKeyword = (): UseMutationResult<
  AlertKeyword[],
  unknown,
  CreateAlertKeyword
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => createAlertKeyword(body),
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [configKeywordsPageAndLimitQueryKey], // Update lại bảng
          refetchType: "active",
        }),
      ]);
    },
  });
};

const updateAlertKeyword = async (data: UpdateAlertKeyword) => {
  const response = await graphClient.request<{ alertKeyword: AlertKeyword }>(
    UPDATE_ALERTS_KEYWORDS,
    {
      id: data.id,
      text: data.text,
      speaker: data.speaker,
      triggerThreshold: data.triggerThreshold,
      color: data.color,
    }
  );
  return response.alertKeyword;
};

export const useUpdateAlertKeyword = (): UseMutationResult<
  AlertKeyword,
  unknown,
  UpdateAlertKeyword
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body) => updateAlertKeyword(body),
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [configKeywordsPageAndLimitQueryKey], // Update lại bảng
          refetchType: "active",
        }),
      ]);
    },
  });
};

export const deleteAlertKeyword = async (ids: string[]) => {
  const response = await graphClient.request<{ deleteAlertKeywords: number }>(
    DELETE_ALERTS_KEYWORDS,
    { ids }
  );
  return response.deleteAlertKeywords;
};

export const useDeleteAlertKeyword = (): UseMutationResult<
  number,
  unknown,
  string[]
> => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ids) => deleteAlertKeyword(ids),
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [configKeywordsPageAndLimitQueryKey], // Update lại bảng
          refetchType: "active",
        }),
      ]);
    },
  });
};
