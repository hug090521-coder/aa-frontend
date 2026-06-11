import { type AIGuidanceTagOnSegmentType } from "@/components/cm-working/transcriptions/types"
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs"
import { useEffect, useMemo, useState } from "react"
import { GoAlertFill } from "react-icons/go"
import { TbAlertOctagonFilled, TbRobotFace } from "react-icons/tb"
import { AIGuidanceTag } from "./AIGuidance/AIGuidanceTag"
import { IoAlertCircle } from "react-icons/io5"
import { countBy } from "lodash"
import useTranslation from "@/utils/hooks/useTranslation"
import { AI_GUIDANCE_TYPE } from "@/constants/ai-guidance"


type Props = {
    aiGuidanceOnCalls: AIGuidanceTagOnSegmentType[]
}
export const AIGuidance = ({
    aiGuidanceOnCalls,
}: Props) => {
    const { t } = useTranslation();
    const [aiGuidanceShowings, setAIGuidanceShowings] = useState<AIGuidanceTagOnSegmentType[]>([])
    const [activeTab, setActiveTab] = useState('all')


    const handleFilterAIGuidance = (data: AIGuidanceTagOnSegmentType[], type: string) => {
        if (type !== 'all') {
            setAIGuidanceShowings(data.filter(item => item.type === type));
        } else {
            setAIGuidanceShowings(data);
        }
    }

    const countByType = useMemo(() => {
        const result = {
            violation: 0,
            notice: 0,
            goodSignal: 0,
        }
        if (!aiGuidanceOnCalls) {
            return result;
        }
        result.violation = countBy(aiGuidanceOnCalls, "type")?.[AI_GUIDANCE_TYPE.VIOLATION] || 0;
        result.notice = countBy(aiGuidanceOnCalls, "type")?.[AI_GUIDANCE_TYPE.NOTICE] || 0;
        result.goodSignal = countBy(aiGuidanceOnCalls, "type")?.[AI_GUIDANCE_TYPE.GOOD_SIGNAL] || 0;

        return result;

    }, [aiGuidanceOnCalls])

    useEffect(() => {
        handleFilterAIGuidance(aiGuidanceOnCalls, activeTab)
    }, [activeTab])

    useEffect(() => {
        if (aiGuidanceOnCalls) {
            handleFilterAIGuidance(aiGuidanceOnCalls, activeTab)
        }
    }, [aiGuidanceOnCalls])

    return (
        <div className="w-full h-full border border-gray-200 rounded-md bg-white">
            {/* header */}
            <div className="flex items-center justify-between px-3 py-2 border-b border-gray-200 text-black">
                <span className="flex items-center gap-1.5">
                    <TbRobotFace size={16} />
                    <span className="font-semibold ">
                        {t("silentMonitoring.aiGuidance.title")}
                    </span>
                </span>
                <Tabs
                    defaultValue={activeTab}
                    onValueChange={setActiveTab}
                >
                    <TabsList className="flex gap-2 w-fit px-1 ">
                        <TabsTrigger
                            value={"all"}
                        >
                            {t("silentMonitoring.aiGuidance.all")}
                        </TabsTrigger>
                        <TabsTrigger
                            value={AI_GUIDANCE_TYPE.VIOLATION}
                        >
                            <GoAlertFill className="text-error" />
                            <span className="text-black text-xs ml-1">
                                {countByType.violation}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger
                            value={AI_GUIDANCE_TYPE.NOTICE}
                        >
                            <TbAlertOctagonFilled className="text-primary" />
                            <span className="text-black text-xs ml-1">
                                {countByType.notice}
                            </span>
                        </TabsTrigger>
                        <TabsTrigger
                            value={AI_GUIDANCE_TYPE.GOOD_SIGNAL}
                        >
                            <IoAlertCircle className="text-success" />
                            <span className="text-black text-xs ml-1">
                                {countByType.goodSignal}
                            </span>
                        </TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            {/* content */}
            <div className="flex flex-col overflow-y-auto gap-3 p-3  h-[calc(100vh-223px)]">
                {aiGuidanceShowings
                    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                    .map(aiGuidanceOnCall => {
                        return <AIGuidanceTag
                            createdAt={aiGuidanceOnCall.createdAt}
                            type={aiGuidanceOnCall.type}
                            name={aiGuidanceOnCall.name}
                            description={aiGuidanceOnCall.description}
                        />
                    })}
            </div>
        </div>
    )
}