import { SummaryTemplateTable } from "@/entities/SummaryTemplate/ui/SummaryTemplateTable";
import useTranslation from "@/utils/hooks/useTranslation";
import { Helmet } from "react-helmet-async"
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";

export const SummaryTemplateView = () => {
    const { t } = useTranslation();

    return (
        <>
            <Helmet>
                <title>{`${t("summaryTemplate.title")}  – Agent Assist`}</title>
            </Helmet>
            <RequiredPermissionsWrapper permissions={PermissionCode.VIEW_SUMMARY_TEMPLATE}>
                <div className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full'>
                    <SummaryTemplateTable />
                </div>
            </RequiredPermissionsWrapper>
        </>
    )
}