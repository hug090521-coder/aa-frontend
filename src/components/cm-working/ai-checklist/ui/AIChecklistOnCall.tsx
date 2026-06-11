import { useAIChecklistOnCall } from "../lib/useAIChecklistOnCall"
import { type AIChecklistOnCall as AIChecklistOnCallType } from "../types";
import { AIChecklist } from "./components/AIChecklist";
import { AIChecklistShortcut } from "./components/AIChecklistShortcut"


type Props = {
    aiChecklists: AIChecklistOnCallType[]
}

export const AIChecklistOnCall = ({
    aiChecklists,
}: Props) => {


    const {
        isShow,
        setIsShow,
    } = useAIChecklistOnCall();

    const onToggleShow = () => {
        setIsShow(prev => !prev);
    }


    return (
        <div className="ml-2">
            {isShow &&
                <AIChecklist
                    onClick={onToggleShow}
                    aiChecklists={aiChecklists}
                />
            }
            {!isShow &&
                <AIChecklistShortcut
                    onClick={onToggleShow}
                />
            }
        </div>
    )
}