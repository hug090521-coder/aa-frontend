import { NotificationTable } from "@/entities/Notification/ui/NotificationTable"
import useTranslation from "@/utils/hooks/useTranslation";
import { Helmet } from "react-helmet-async"

export const NotificationView = () => {
    const { t } = useTranslation();

    return (
        <>
            <Helmet>
                <title>{`${t("nav.advanceGroup.notification")} – Agent Assist`}</title>
            </Helmet>
            <div className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full'>
                <NotificationTable />
            </div>
        </>
    )
}