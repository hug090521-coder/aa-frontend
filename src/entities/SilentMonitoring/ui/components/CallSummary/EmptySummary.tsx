import { IconEmpty } from "@/components/cm-working/transcriptions/components/IconEmpty";
import useTranslation from "@/utils/hooks/useTranslation";

export const EmptySummary = () => {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col items-center justify-center pt-4 gap-1" >
            {IconEmpty(100, 80)}
            <span className="text-black ">
                {t("cmWorking.summary.empty")}
            </span>
            <p
                className="text-gray-500  whitespace-pre-line text-center"
                dangerouslySetInnerHTML={{ __html: "Vui lòng chọn template để tóm tắt" }} />
        </div >
    )
}