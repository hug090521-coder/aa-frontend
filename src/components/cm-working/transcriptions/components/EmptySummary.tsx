import useTranslation from "@/utils/hooks/useTranslation";
import { IconEmpty } from "./IconEmpty"

export const EmptySummary = () => {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col items-center justify-center pt-4 gap-2" >
            {IconEmpty()}
            <span className="text-black ">
                {t("cmWorking.summary.empty")}
            </span>
            {/* <p
                className="text-gray-500  whitespace-pre-line text-center"
                dangerouslySetInnerHTML={{ __html: t("cmWorking.summary.emptyDescription") }} /> */}
        </div >
    )
}