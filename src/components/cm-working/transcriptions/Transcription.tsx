import { PiChats } from "react-icons/pi";
import {
    Tabs,
    TabsList,
    TabsTrigger,
    TabsContent,
} from "@/components/shadcn/tabs";
import CustomerMessage from "./CustomerMessage";
import AgentMessage from "./AgentMessage";
import { FiCopy } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { RiCopilotFill, RiDeleteBinLine } from "react-icons/ri";
import {
    IoChevronDownSharp,
    IoChevronUpSharp,
    IoHandRight,
} from "react-icons/io5";
import CustomTooltip from "@/components/template/CustomTooltip";
import { fetchRaiseHand } from "./service/raiseHandApi";
import { Button } from "@/components/shadcn/button";
import { type Dispatch, type SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import { Spinner } from "@/components/ui";
import { useSocket } from "@/services/socket/useSocket";
import { type AskGenAI } from "@/entities/Call/types";
import { AnswerFromAskGenAI } from "./components/AnswerFromAskGenAI";
import { cn } from "@/lib/utils";
import { onCopyText, removeHtmlFromText } from "@/utils/util";
import { useCurrentUser } from "@/entities/User/service/userService";
import { PermissionCode, RoleCodes } from "@/@types/users";
import { useToast } from "@/hooks/use-toast";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { CM_WORKING_CALL_STATUS } from "@/views/AgentWorkspace/constants/cmworking.constant";
import { usePermissions } from "@/hooks/usePermissions";

export interface TranscriptionsProps {
    callId?: string | null;
    callStatus: string;
    uniqueTranscripts: any[];
    isAskGenAiPending: boolean;
    askGenAIAnswer: AskGenAI[];
    activeTab: string;
    raiseHand: boolean;
    setUniqueTranscripts?: Dispatch<SetStateAction<any[]>>;
    onAskGenAI: () => void;
    setActiveTab: (val: string) => void;
    onClearAskGenAI: () => void;
}


function Transcriptions({
    callId,
    callStatus,
    uniqueTranscripts,
    isAskGenAiPending,
    askGenAIAnswer,
    activeTab,
    raiseHand,
    setUniqueTranscripts,
    onAskGenAI,
    setActiveTab,
    onClearAskGenAI,
}: TranscriptionsProps) {
    const { t } = useTranslation();
    const { toast } = useToast();

    const { hasPermission } = usePermissions();
    const { data: userData } = useCurrentUser();
    const hasAskGenAIPermission = hasPermission(PermissionCode.ASK_GENAI);

    const callIdRef = useRef(callId);
    const parentRef = useRef<HTMLDivElement>(null);
    const [typingMessage, setTypingMessage] = useState<{ message: string, channel: string } | null>(null);
    const [showTranscription, setShowTranscription] = useState(true);

    const [raisingHand, setRaisingHand] = useState<boolean>(raiseHand);

    const { socket } = useSocket();

    const handleRaiseHand = async () => {
        if (callIdRef.current) {
            setRaisingHand(true);
            await fetchRaiseHand(callIdRef.current);
        }
    };

    const toggleShowTranscription = () => {
        setShowTranscription(!showTranscription);
    };

    const copyTranscripts = (uniqueTranscripts: any[]) => {
        const text = [...uniqueTranscripts]
            .map(
                (item) =>
                    removeHtmlFromText(`${item.channel === "agent" ? "Agent" : "Customer"}: ${item.content}`)
            )
            .join("\n");
        onCopyText(text, toast, t);
    };

    const handleRaiseHandFromSocket = (event: string, data: any) => {
        if (data?.callId !== callIdRef.current) return;

        if (event === SOCKET_EVENT_TYPE.LOWER_HAND || event === SOCKET_EVENT_TYPE.RESET_RAISE_HAND) {
            setRaisingHand(false);
            return;
        }
    }

    async function onConversation(message: any) {
        const { event, data } = JSON.parse(message);

        // Handle Raisehand trả về
        handleRaiseHandFromSocket(event, data);

        if (event !== "event" && event !== "supervisor") return;

        if (!data.call_id) {
            console.log("Call ID mismatch, ignoring message call_id ", data.call_id);
            return;
        }
        if (callIdRef.current !== data.call_id) {
            return;
        }

        const status = data.final;
        if (status && data?.transcript_norm) {
            console.log("User hiện tại: ", userData?.email);
            console.log("transcript data: ", data);
            const transcriptInfo = {
                status: status,
                content: data?.metadata?.transcript_norm || data?.transcript_norm,
                channel: data.channel_id,
                sentiment: {
                    label: data?.sentiment_label,
                    score: data?.sentiment_score,
                },
                segmentId: data?.segment_id,
                segmentCreatedAt: data?.segment_created_at,
            };

            if (setUniqueTranscripts) {
                setUniqueTranscripts(prev => ([...prev, transcriptInfo]));
            }
            setTypingMessage(null);
        } else {
            setTypingMessage({
                message: data?.transcript,
                channel: data?.channel_id
            });
        }
    }

    useEffect(() => {
        setRaisingHand(raiseHand);
    }, [raiseHand]);

    useEffect(() => {
        if (socket) {
            socket.on("alert", onConversation);
            return () => {
                socket.off("alert", onConversation);
            };
        }
    }, [socket]);

    useEffect(() => {
        const messagesEndRefEle = document.getElementById("messagesEndRef");
        if (messagesEndRefEle) {
            messagesEndRefEle.scrollIntoView({ behavior: "smooth" });
        }
    }, [typingMessage?.channel, typingMessage?.message, uniqueTranscripts.length]);

    useEffect(() => {
        callIdRef.current = callId;
    }, [callId])


    return (
        <div
            className={` bg-[#FFFFFF] flex flex-grow w-full over transition-all border-t duration-300 ${showTranscription ? "h-[100px]" : "h-fit"
                }`}
        >
            <div className="flex justify-between w-full p-2">
                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="w-full pb-3 space-y-2"
                >
                    <div className="flex items-center gap-2 w-full justify-between">
                        <div className="flex items-center gap-2">
                            <PiChats className="text-dark-text-primary w-5 h-5" />
                            <p className="text-dark-text-primary font-medium text-base">
                                {t("cmWorking.transcription")}
                            </p>
                        </div>
                        <Button
                            variant={"ghost"}
                            size={"icon"}
                            onClick={toggleShowTranscription}
                            className="text-blue-primary pr-0 text-xs hover:underline focus:outline-none"
                        >
                            {showTranscription ? (
                                <IoChevronUpSharp />
                            ) : (
                                <IoChevronDownSharp />
                            )}
                        </Button>
                    </div>
                    {showTranscription ? (
                        <>
                            <div className="flex items-center justify-between">
                                <TabsList>
                                    <TabsTrigger value="conversation">
                                        {t("cmWorking.conversationTab")}
                                    </TabsTrigger>
                                    {hasAskGenAIPermission && (
                                        <TabsTrigger value="genAI">
                                            {t("cmWorking.genAI.title")}
                                        </TabsTrigger>
                                    )}
                                </TabsList>
                                <div className="space-x-2 flex flex-nowrap">
                                    {hasAskGenAIPermission && callId && callStatus === CM_WORKING_CALL_STATUS.GENERATING && (
                                        <CustomTooltip title={t("cmWorking.genAI.title")}>
                                            <Button
                                                variant={"outline"}
                                                className="p-0!"
                                                size={"icon"}
                                                onClick={onAskGenAI}
                                                disabled={isAskGenAiPending}
                                            >
                                                {isAskGenAiPending ? (
                                                    <Spinner size={20} />
                                                ) : (
                                                    <RiCopilotFill className="w-5 h-5" />
                                                )}
                                            </Button>
                                        </CustomTooltip>
                                    )}
                                    {callId
                                        && callStatus === CM_WORKING_CALL_STATUS.GENERATING
                                        && <CustomTooltip title={t("seatingManagement.raiseHand")}>
                                            <Button
                                                disabled={raisingHand}
                                                variant={"outline"}
                                                size={"icon"}
                                                onClick={handleRaiseHand}
                                            >
                                                <IoHandRight className={cn("w-5 h-5", raisingHand ? "text-[#fec89a]" : "")} />
                                            </Button>
                                        </CustomTooltip>
                                    }
                                    <CustomTooltip title={t("common.copy")}>
                                        <Button
                                            disabled={!uniqueTranscripts || uniqueTranscripts.length === 0}
                                            variant={"outline"}
                                            size={"icon"}
                                            onClick={() => copyTranscripts(uniqueTranscripts)}
                                        >
                                            <FiCopy className="text-dark-text-primary" />
                                        </Button>
                                    </CustomTooltip>
                                </div>
                            </div>
                            <div className="h-[calc(100%-80px)] bg-white overflow-auto border rounded-lg px-2">
                                <TabsContent value="conversation" className="w-full">
                                    <div ref={parentRef} className="flex flex-col gap-2 pt-2">
                                        {uniqueTranscripts.map(
                                            (chat, index) => {
                                                let MessageComponent = null;
                                                if (chat.channel === "agent") {
                                                    MessageComponent = AgentMessage;
                                                } else if (chat.channel === "customer") {
                                                    MessageComponent = CustomerMessage;
                                                }

                                                return (
                                                    <div key={index}>
                                                        {MessageComponent && (
                                                            <MessageComponent
                                                                status={chat.status}
                                                                message={chat.content}
                                                                emotionlabel={chat.emotionLabel}
                                                                sentimentlabel={chat.sentiment.label}
                                                                sentimentvalue={chat.sentiment.score}
                                                                segmentId={chat.segmentId}
                                                                segmentCreatedAt={chat.segmentCreatedAt}
                                                                aiGuidanceTagOnSegments={chat.aiGuidanceTagOnSegments}
                                                            />
                                                        )}
                                                    </div>
                                                );
                                            }
                                        )}
                                        {typingMessage &&
                                            typingMessage.message &&
                                            typingMessage.channel === "agent" &&
                                            (
                                                <AgentMessage
                                                    message={typingMessage.message}
                                                />
                                            )}
                                        {typingMessage &&
                                            typingMessage.message &&
                                            typingMessage.channel === "customer" && (
                                                <CustomerMessage
                                                    message={typingMessage.message}
                                                />
                                            )}
                                        <div id="messagesEndRef" className="h-0" />
                                    </div>
                                </TabsContent>
                                <TabsContent value="genAI" className=" w-full">
                                    <div className="flex flex-col items-start gap-2 p-1">
                                        {askGenAIAnswer.map((askGenAI, index) => {
                                            const isLast = index === askGenAIAnswer.length - 1;
                                            return (
                                                <>
                                                    <AnswerFromAskGenAI
                                                        askGenAI={askGenAI}
                                                        index={index}
                                                    />
                                                    {!isLast &&
                                                        <hr className="w-full mt-3" />
                                                    }
                                                </>)
                                        })}
                                    </div>
                                    {askGenAIAnswer.length > 0 &&
                                        <CustomTooltip title={t("common.delete")}>
                                            <Button
                                                variant={"outline"}
                                                size={"icon"}
                                                onClick={onClearAskGenAI}
                                                className="sticky bottom-2 float-right"
                                            >
                                                <RiDeleteBinLine className="text-red-500" />
                                            </Button>
                                        </CustomTooltip>
                                    }
                                </TabsContent>
                            </div>
                        </>
                    ) : (
                        <></>
                    )}
                </Tabs>
            </div>
        </div>
    );
}

export default Transcriptions;
