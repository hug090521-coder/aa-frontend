import { graphClient } from "@/services/graphql/graphqlClient";
import type { CreateMemo, TMemoList, UpdateMemo } from "../types/memo.type";
import {
  CREATE_MEMO,
  DELETE_MEMO,
  GET_MEMOS_BY_CALL_ID,
  UPDATE_MEMO,
} from "./gql";
import {
  keepPreviousData,
  useMutation,
  type UseMutationResult,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

export const memoQueryKey = "memo";

export const fetchMemosByCallId = async (callId: string) => {
  if (!callId) return [];
  const response = await graphClient.request<{ memos: TMemoList[] }>(
    GET_MEMOS_BY_CALL_ID,
    { callId }
  );
  return response.memos;
};

export const useMemosByCallId = (callId: string) =>
  useQuery({
    queryKey: [memoQueryKey, callId],
    queryFn: () => fetchMemosByCallId(callId),
    placeholderData: keepPreviousData,
    enabled: !!callId,
  });

export const createMemo = async (
  callId: string,
  content: string,
  time: number,
  userId: string
) => {
  const response = await graphClient.request<{ createMemo: TMemoList }>(
    CREATE_MEMO,
    {
      callId,
      content,
      createdById: userId,
      time,
    }
  );
  return response.createMemo;
};

export const useCreateMemo = (): UseMutationResult<
  TMemoList,
  unknown,
  CreateMemo
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ callId, content, time, createdById }) =>
      createMemo(callId, content, time, createdById),
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [memoQueryKey],
          refetchType: "active",
        }),
      ]);
    },
    onError: (error) => {
      console.error("Error creating memo:", error);
    },
  });
};

export const updateMemo = async (id: string, content: string) => {
  const response = await graphClient.request<{ updateMemo: TMemoList }>(
    UPDATE_MEMO,
    { id, content }
  );

  return response.updateMemo;
};

export const useUpdateMemo = (): UseMutationResult<
  TMemoList,
  unknown,
  UpdateMemo
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, content }) => updateMemo(id, content),
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [memoQueryKey],
          refetchType: "active",
        }),
      ]);
    },
  });
};

export const deleteMemo = async (id: string) => {
  const response = await graphClient.request<{ deleteMemo: TMemoList }>(
    DELETE_MEMO,
    { id }
  );
  return response.deleteMemo;
};

export const useDeleteMemo = (): UseMutationResult<
  TMemoList,
  unknown,
  string
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id) => deleteMemo(id),
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [memoQueryKey],
          refetchType: "active",
        }),
      ]);
    },
  });
};
