import { CallHistoryTable } from "@/entities/CallHistory/ui/CallHistoryTable";
import useTranslation from "@/utils/hooks/useTranslation";
import { Helmet } from "react-helmet-async"

export const CallHistoryView = () => {
    const { t } = useTranslation();
    return (
        <>
            <Helmet>
                <title>{`${t("callHistory.title")} – Agent Assist`}</title>
            </Helmet>
            <div className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full'>
                <CallHistoryTable />
            </div>
        </>
    )
}