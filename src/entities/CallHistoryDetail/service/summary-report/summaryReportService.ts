import { graphClient } from "@/services/graphql/graphqlClient";
import { CREATE_SUMMARY_REPORT } from "./gql";
import { useMutation, type UseMutationResult, useQueryClient } from "@tanstack/react-query";
import { callDetailQueryKey } from "../callHistoryDetailService";

const createSummaryReport = async (
  summaryId: string,
  callId: string,
  templateId: string,
  newContent: string,
  nodeErrors: string
) => {
  const response = await graphClient.request<{
    createSummaryReport: TSummaryReport;
  }>(CREATE_SUMMARY_REPORT, {
    summaryId,
    callId,
    templateId,
    newContent,
    nodeErrors,
  });

  return response.createSummaryReport;
};

export const useCreateSummaryReport = (): UseMutationResult<
  TSummaryReport,
  unknown,
  TCreateSummaryReportInput
> => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ summaryId, callId, templateId, newContent, nodeErrors }) =>
      createSummaryReport(summaryId, callId, templateId, newContent, nodeErrors),
    onSuccess: (data) => {
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: [callDetailQueryKey],
          refetchType: "active",
        }),
      ]);
    },
    onError: (error) => {
      console.error("Error creating summary report:", error);
    },
  });
};
