import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/shadcn/tabs"
import { AIChecklist } from "./components/AIChecklist"
import { AIGuidance } from "./components/AIGuidance"
import { AIKnowledge } from "./components/AIKnowledge"
import { InfoAgent } from "./components/InfoAgent"
import { Transcription } from "./components/Transcription"
import { WarningLabel } from "./components/WarningLabel"
import { InfoCall } from "./components/InfoCall/InfoCall"
import { useSilentMonitoring } from "../lib/useSilentMonitoring"
import { GenAI } from "./components/GenAI"
import { useEffect, useMemo, useRef, useState } from "react"
import { EndCall } from "./components/EndCall/EndCall"
import Loading from "@/components/shared/Loading"
import { CALL_STATUS, CALL_TRANSFER_TYPE } from "@/entities/CallHistory/types"
import { Button as ButtonShadcn } from "@/components/shadcn/button"
import { RiCopilotFill } from "react-icons/ri"
import { ACTIVE_TAB } from "../types"
import { ModalCreateAskGenAI } from "@/views/AgentWorkspace/ModalCreateAskGenAI"
import { Button, Spinner } from "@/components/ui"
import { CallSummary } from "./components/CallSummary"
import useTranslation from "@/utils/hooks/useTranslation"
import { useCurrentUser } from "@/entities/User/service/userService"
import { cn } from "@/lib/utils"
import { VscTriangleLeft, VscTriangleRight } from "react-icons/vsc"


export const SilentMonitoring = () => {
    const { t } = useTranslation();
    const { data: currentUser } = useCurrentUser();

    const bottomConversationRef = useRef<HTMLDivElement>(null);
    const bottomGenAIRef = useRef<HTMLDivElement>(null);

    const [showCallInfo, setShowCallInfo] = useState(true)

    const {
        currentCallDetail,
        isLoadingCurrentCallDetail,
        endCall,
        activeTab,
        setActiveTab,
        transcriptions,
        aiGuidanceOnCalls,
        aiChecklists,
        aiKnowledges,
        askGenAIs,
        alertListInCall,
        holdState,
        customerEmotion,
        isOpenModalAskGenAI,
        setCustomerEmotion,
        setIsOpenModalAskGenAI,
        onSubmitAskGenAI,
        isLoadingAskGenAI,
    } = useSilentMonitoring();

    
    // const isMainCall = useMemo(() => {
    //     return currentCallDetail?.callType === CALL_TRANSFER_TYPE.MAIN
    // }, [currentCallDetail?.callType]);

    // const isTransferCall = useMemo(() => {
    //     return currentCallDetail?.callType === CALL_TRANSFER_TYPE.TRANSFER
    // }, [currentCallDetail?.callType]);

    // const isCallOfSV = useMemo(() => {
    //     return currentCallDetail?.agent?.id === currentUser?.id
    // }, [currentCallDetail, currentUser]);

    useEffect(() => {
        if (!currentCallDetail) return
        setCustomerEmotion(currentCallDetail?.customerEmotion)
    }, [currentCallDetail])

    useEffect(() => {
        bottomConversationRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [transcriptions?.length]);

    useEffect(() => {
        bottomGenAIRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [askGenAIs?.length]);


    if (!currentCallDetail) {
        return <></>
    }

    if (isLoadingCurrentCallDetail) {
        return (<div className="flex flex-auto flex-col h-[100vh]">
            <Loading loading={true} />
        </div>)
    }

    // if ((currentCallDetail.status === CALL_STATUS.END_CALL || endCall) && !isTransferCall) {
    //     return <EndCall />
    // }
    if (currentCallDetail.status === CALL_STATUS.END_CALL || endCall) {
        return <EndCall />
    }
    if (currentCallDetail.endSession) {
        return <EndCall />
    }

    return (
        <>
            <ModalCreateAskGenAI
                open={isOpenModalAskGenAI}
                onOpenChange={setIsOpenModalAskGenAI}
                onSubmit={onSubmitAskGenAI}
            />
            <div className="flex gap-3 h-full">
                <div className={cn("relative flex", showCallInfo ? "w-[30%]" : "w-2")}>
                    <div className={cn("flex-grow h-full flex-col gap-2 bg-white p-3", showCallInfo ? "flex" : "hidden")}>
                        <InfoAgent
                            call={currentCallDetail}
                            holdState={holdState}
                            endCall={endCall}
                            customerEmotion={customerEmotion}
                        />
                        <WarningLabel
                            alertList={alertListInCall}
                        />
                        <Tabs
                            value={activeTab}
                            onValueChange={setActiveTab}
                            className="w-full h-full"
                        >
                            <div className="flex items-center gap-1 overflow-x-auto">
                                <TabsList>
                                    {/* {(currentCallDetail.status === CALL_STATUS.END_CALL || endCall)
                                        && isTransferCall
                                        && isCallOfSV
                                        && (
                                            <TabsTrigger
                                                value={ACTIVE_TAB.SUMMARY}
                                                className="text-[11px]"
                                            >
                                                {t("silentMonitoring.tab.summary")}
                                            </TabsTrigger>
                                        )
                                    } */}
                                    <TabsTrigger
                                        value={ACTIVE_TAB.INFO}
                                        className="text-[11px]"
                                    >
                                        {t("silentMonitoring.tab.info")}
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value={ACTIVE_TAB.CONVERSATION}
                                        className="text-[11px]"
                                    >
                                        {t("silentMonitoring.tab.conversation")}
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value={ACTIVE_TAB.GEN_AI}
                                        className="text-[11px]"
                                    >
                                        {t("silentMonitoring.tab.genAI")}
                                    </TabsTrigger>
                                </TabsList>
                                {/* {currentCallDetail.status !== CALL_STATUS.END_CALL
                                    && !endCall
                                    && !isMainCall
                                    && isCallOfSV
                                    && (
                                        <Button
                                            variant={"outline"}
                                            className=""
                                            size={"icon"}
                                            onClick={() => setIsOpenModalAskGenAI(true)}
                                            disabled={isLoadingAskGenAI}
                                        >
                                            {isLoadingAskGenAI ? (
                                                <Spinner size={20} className="mx-4" />
                                            ) : (
                                                <RiCopilotFill className="!w-10 h-4" />
                                            )}
                                        </Button>
                                    )} */}
                            </div>
                            <div className="mt-2 h-[calc(100vh-492px)] ">
                                {/* <TabsContent
                                    value={ACTIVE_TAB.SUMMARY}
                                    forceMount={true}
                                    hidden={activeTab !== ACTIVE_TAB.SUMMARY}
                                    className="mt-0 h-full"
                                >
                                    <CallSummary
                                        call={currentCallDetail}
                                    />
                                </TabsContent> */}
                                <TabsContent value={ACTIVE_TAB.INFO}
                                    className="mt-0 h-full">
                                    <div className="h-full overflow-y-auto border border-gray-200 rounded-md p-3">
                                        <InfoCall
                                            call={currentCallDetail}
                                            holdState={holdState}
                                            endCall={endCall}
                                        />
                                    </div>
                                </TabsContent>
                                <TabsContent
                                    value={ACTIVE_TAB.CONVERSATION}
                                    forceMount={true}
                                    hidden={activeTab !== ACTIVE_TAB.CONVERSATION}
                                    className="mt-0 h-full"
                                >
                                    <div className="h-full overflow-y-auto border border-gray-200 rounded-md p-3">
                                        <Transcription
                                            transcriptions={transcriptions}
                                        />
                                        <div ref={bottomConversationRef} />
                                    </div>
                                </TabsContent>
                                <TabsContent
                                    value={ACTIVE_TAB.GEN_AI}
                                    forceMount={true}
                                    hidden={activeTab !== ACTIVE_TAB.GEN_AI}
                                    className="mt-0 h-full"
                                >
                                    <div className="h-full overflow-y-auto border border-gray-200 rounded-md p-3">
                                        <GenAI
                                            askGenAIs={askGenAIs}
                                        />
                                        <div ref={bottomGenAIRef} />
                                    </div>
                                </TabsContent>
                            </div>
                        </Tabs>
                    </div>
                    <Button
                        size="xs"
                        icon={showCallInfo ? <VscTriangleLeft /> : <VscTriangleRight />}
                        className={`absolute top-1/2  translate-y-[1/2] justify-self-center mr-1 self-center h-10 ${
                            showCallInfo ? "-right-8" : "-ml-5 -right-2"
                        }`}
                        onClick={() => setShowCallInfo(!showCallInfo)}
                    />
                </div>

                <div className={cn("min-w-[400px]", showCallInfo ? "w-[40%]" : "w-[60%]")}>
                    <AIGuidance
                        aiGuidanceOnCalls={aiGuidanceOnCalls}
                    />
                </div>

                <div className={cn("h-full flex flex-col justify-between gap-2", showCallInfo ? "w-[30%]" : "flex-grow" )}>
                    <AIChecklist
                        aiChecklists={aiChecklists}
                    />
                    <AIKnowledge
                        aiKnowledges={aiKnowledges}
                    />
                </div>

            </div>
        </>
    )
}