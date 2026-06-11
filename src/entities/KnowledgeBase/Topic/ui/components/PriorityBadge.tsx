import useTranslation from "@/utils/hooks/useTranslation";
import type { FC } from "react";
import { FiFlag } from "react-icons/fi";

type Props = {
    priority: number
}

export const PriorityBadge: FC<Props> = ({ priority }) => {
    const { t } = useTranslation();

    const switchColorAndLabel = (priority: number) => {
        const resLow = {
            color: 'border-gray-200 text-gray-500',
            lable: t("knowledgeBase.topicTable.optionPriorities.1")
        }
        switch (priority) {
            case 1:
                return resLow
            case 2:
                return {
                    color: 'border-blue-200 text-blue-600',
                    lable: t("knowledgeBase.topicTable.optionPriorities.2")
                }
            case 3:
                return {
                    color: 'border-red-200 text-red-500',
                    lable: t("knowledgeBase.topicTable.optionPriorities.3")
                }
            default:
                return resLow
        }
    }

    const { color, lable } = switchColorAndLabel(priority);


    return (
        <div className={`flex items-center justify-center w-fit border rounded-md gap-1 px-2.5 py-1 ${color}`}>
            <FiFlag />
            <span>
                {lable}
            </span>
        </div>
    );
}