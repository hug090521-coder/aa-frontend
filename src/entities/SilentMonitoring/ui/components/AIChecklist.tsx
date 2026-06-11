import { type AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types";
import { AIChecklistItem } from "@/components/cm-working/ai-checklist/ui/components/AIChecklistItem";
import useTranslation from "@/utils/hooks/useTranslation";
import { BsListCheck } from "react-icons/bs"

type Props = {
    aiChecklists: AIChecklistOnCall[]
}

export const AIChecklist = ({
    aiChecklists,
}: Props) => {
    const { t } = useTranslation();
    return (
        <div className="flex  flex-col border border-gray-200 rounded-md bg-white min-w-60 h-60">
            {/* title */}
            <div className="flex items-center justify-between px-3 py-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                    <BsListCheck color="black" size={16} />
                    <span className="text-black font-semibold">
                        {t("aiChecklist.title")}
                    </span>
                </div>
            </div>
            {/* content */}
            <div className="flex flex-col p-3 gap-2 overflow-y-auto">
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