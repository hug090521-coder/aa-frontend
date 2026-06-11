import { BsListCheck } from "react-icons/bs"
import { RiCloseLargeFill } from "react-icons/ri"
import { type AIChecklistOnCall } from "../../types";
import { AIChecklistItem } from "./AIChecklistItem";
import useTranslation from "@/utils/hooks/useTranslation";

type Props = {
    aiChecklists: AIChecklistOnCall[]
    onClick: () => void;
}

export const AIChecklist = ({
    aiChecklists,
    onClick,
}: Props) => {
    const { t } = useTranslation();
    return (
        <div className="flex flex-col border border-gray-200 rounded-md bg-white min-w-60">
            {/* title */}
            <div className="flex items-center justify-between p-3 border-b border-gray-200">
                <div className="flex items-center gap-2">
                    <BsListCheck color="black" size={16} />
                    <span className="text-black font-semibold">
                        {t("aiChecklist.title")}
                    </span>
                </div>
                <button
                    onClick={onClick}
                >
                    <RiCloseLargeFill color="black" />
                </button>
            </div>
            {/* content */}
            <div className="flex flex-col p-3 gap-2 h-[calc(100vh-215px)] overflow-y-auto">
                {aiChecklists.map(aiChecklist => {
                    return <AIChecklistItem
                        key={aiChecklist.id}
                        completed={aiChecklist.completed}
                        name={aiChecklist.name}
                    />
                })}
            </div>
        </div>
    )
}