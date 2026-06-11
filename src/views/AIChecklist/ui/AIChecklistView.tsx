import { AIChecklistTable } from "@/entities/AIChecklist/ui/AIChecklistTable";
import useTranslation from "@/utils/hooks/useTranslation";
import { Helmet } from "react-helmet-async"

export const AIChecklistView = () => {
    const { t } = useTranslation();

    return (
        <>
            <Helmet>
                <title>{`${t("aiChecklist.title")}  – Agent Assist`}</title>
            </Helmet>
            <div className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full'>
                <AIChecklistTable />
            </div>
        </>
    )
}