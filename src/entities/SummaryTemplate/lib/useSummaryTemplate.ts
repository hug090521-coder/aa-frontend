import { useNodeGroups } from "../service/nodeService"
import { useCreateSummaryTemplateService, useDeleteSummaryTemplateService, useDuplicateSummaryTemplateService, useSetDefaultSummaryTemplateService, useUpdateSummaryTemplateActiveService, useUpdateSummaryTemplateService } from "../service/summaryTemplateService";


export const useSummaryTemplate = () => {

    const {
        data: nodeGroups,
        refetch: refetchNodeGroups
    } = useNodeGroups();

    const {
        mutateAsync: mutateAsyncCreate,
        isPending,
        isSuccess,
    } = useCreateSummaryTemplateService();

    const {
        mutateAsync: mutateAsyncEdit,
    } = useUpdateSummaryTemplateService();

    const {
        mutateAsync: mutateAsyncDelete,
    } = useDeleteSummaryTemplateService();

    const {
        mutateAsync: mutateAsyncUpdateActive,
    } = useUpdateSummaryTemplateActiveService();

    const {
        mutateAsync: mutateAsyncSetDefault,
    } = useSetDefaultSummaryTemplateService();

    const {
        mutateAsync: mutateAsyncDuplicate,
    } = useDuplicateSummaryTemplateService();

    return {
        nodeGroups,
        refetchNodeGroups,
        mutateAsyncCreate,
        mutateAsyncEdit,
        mutateAsyncDelete,
        mutateAsyncUpdateActive,
        mutateAsyncDuplicate,
        mutateAsyncSetDefault,
    }
}