import useTranslation from "@/utils/hooks/useTranslation";
import { SUMMARY_TYPE_LABEL } from "../../types"

export const SummaryTemplateType = (
    { type }: { type: string }
) => {
    const { t } = useTranslation();

    return (
        <>
            {t(SUMMARY_TYPE_LABEL[type])}
        </>
    )
}