import { useContext, useEffect, useRef, useState } from "react";
import { SilentMonitoringContext } from "./SilentMonitoringProvider";
import { ACTIVE_TAB, type HoldState, type TranscriptionType } from "../types";
import { useSocket } from "@/services/socket/useSocket";
import { type AIGuidanceTagOnSegmentType } from "@/components/cm-working/transcriptions/types";
import { type AIChecklistOnCall } from "@/components/cm-working/ai-checklist/types";
import type { AskGenAI, Segment, SegmentOnTopic } from "@/entities/Call/types";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { getHoldDuration, getHoldingDuration, getHoldTotal } from "@/utils/holdTimeCaculation";
import { askGenAI } from "@/entities/Call/service/callService";
import { useUpdateEndSessionCallService } from "../service/callService";
import { fetchAgentAlertListById } from "@/entities/SeatingManagement/service/alertService";
import { fetchSegmentById } from "@/entities/CallHistoryDetail/service/segmentService";

export const useSilentMonitoring = () => {
    const { socket } = useSocket();

    const context = useContext(SilentMonitoringContext);
    if (!context) {
        throw new Error(
            'useSilentMonitoring must be used inside SilentMonitoringProvider',
        );
    }
    const contextRef = useRef(context);

    const callId = context.callId || '';

    const [endCall, setEndCall] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<string>(ACTIVE_TAB.INFO);
    const [transcriptions, setTranscriptions] = useState<TranscriptionType[]>([]);
    const [aiGuidanceOnCalls, setAIGuidanceOnCalls] = useState<AIGuidanceTagOnSegmentType[]>([]);
    const [aiChecklists, setAIChecklists] = useState<AIChecklistOnCall[]>([]);
    const [aiKnowledges, setAIKnowledges] = useState<SegmentOnTopic[]>([]);
    const [askGenAIs, setAskGenAIs] = useState<AskGenAI[]>([]);
    const [alertListInCall, setAlertListInCall] = useState<TAlertList[]>([]);
    const [holdState, setHoldState] = useState<HoldState>({
        holdStatus: '',
        holdingDuration: 0,
        holdDuration: 0,
        holdTotal: 0,
        holdTimes: []
    });
    // const [showEmotionNegativeCustomer, setShowEmotionNegativeCustomer] = useState<boolean>(false);
    const [customerEmotion, setCustomerEmotion] = useState<CustomerEmotion>()
    const [isOpenModalAskGenAI, setIsOpenModalAskGenAI] = useState(false);
    const [isLoadingAskGenAI, setIsLoadingAskGenAI] = useState(false);
    const transcriptionsRef = useRef<TranscriptionType[]>([]);

    const updateAlert = (event: string, data: any) => {
        if (event === SOCKET_EVENT_TYPE.TRIGGER_ALERT) {
            if (contextRef.current.currentCallDetail?.agentId === data.userId) {
                setAlertListInCall(data.state?.value.rawAlert);
            }
        }
    }

    const onSubmitAskGenAI = (message: string) => {
        setIsLoadingAskGenAI(true);
        setIsOpenModalAskGenAI(false);
        askGenAI(message, callId)
            .then((data: AskGenAI) => {
                setActiveTab(ACTIVE_TAB.GEN_AI);
                // setAskGenAIs((prev) => [...prev, data]);     // Đã được cập nhật trong socket
            })
            .finally(() => setIsLoadingAskGenAI(false));
    };

    const {
        mutateAsync: mutateAsyncEndSessionCall,
        isPending: isLoadingEndSessionCall
    } = useUpdateEndSessionCallService();

    const getAlertListFirstTime = async (agentId: string) => {
        try {
            const res = await fetchAgentAlertListById(agentId);
            setAlertListInCall(
                res.alertList.rawAlert
            );
        } catch (error) {
            console.error("Failed to fetch alert list:", error);
        }
    };

    const onAlert = (message: any) => {
        const { event, data } = JSON.parse(message);

        const callIdFromSocket = data?.call_id || data?.callId || '';

        // Update alert
        updateAlert(event, data)

        if (!callId || !callIdFromSocket || callId !== callIdFromSocket) {
            return;
        }

        switch (event) {
            case SOCKET_EVENT_TYPE.EVENT:
            case SOCKET_EVENT_TYPE.SUPERVISOR: {
                if (data.stop === true) {
                    setEndCall(true);
                }
                const message = data?.metadata?.transcript_norm || data?.transcript_norm;
                if (data.final && message) {
                    const transcriptInfo: TranscriptionType = {
                        segmentId: data?.segment_id,
                        channel: data.channel_id,
                        message: message,
                        sentimentLabel: data?.sentiment_label,
                        sentimentScore: data?.sentiment_score
                    };
                    setTranscriptions(prev => ([...prev, transcriptInfo]))
                }
                break;
            }
            case SOCKET_EVENT_TYPE.SEARCH:
                setAIKnowledges(prev => [...prev, data]);
                break;
            case SOCKET_EVENT_TYPE.AI_CHECKLIST: {
                const { aiChecklistOnCallId } = data;
                setAIChecklists(prev => prev.map(item => ({
                    ...item,
                    ...(item.id === aiChecklistOnCallId && {
                        completed: true
                    })
                })))
                break;
            }
            case SOCKET_EVENT_TYPE.AI_GUIDANCE: {
                const { aiGuidanceTagOnSegments } = data;
                if (aiGuidanceTagOnSegments) {
                    setAIGuidanceOnCalls(prev => [...prev, ...(aiGuidanceTagOnSegments || [])])
                }
                break;
            }
            case SOCKET_EVENT_TYPE.MARK_DOCUMENT_READ: {
                const { topicId, topicIdInDocument, segmentId } = data;
                setAIKnowledges(prev => prev.map(item => {
                    if (item.segmentId === segmentId && item.topicId === topicId) {
                        const documentFAQs = item.documentFAQ;
                        const documentFAQNew = documentFAQs?.map((document) => {
                            if (document.topicId === topicIdInDocument) {
                                return {
                                    ...document,
                                    read: true
                                }
                            }
                            return document;
                        })
                        return {
                            ...item,
                            documentFAQ: documentFAQNew
                        };
                    }
                    return item;
                }))
                break;
            }
            case SOCKET_EVENT_TYPE.ASK_GEN_AI: {
                const { askGenAI } = data;
                setAskGenAIs(prev => [...prev, { ...askGenAI }])
                break;
            }
            // case SOCKET_EVENT_TYPE.WARNING: {
            //     const warningLabel = data?.state?.value?.warningLabel;
            //     if (warningLabel) {
            //         setWarningLabels(prev => [...prev, { ...warningLabel }])
            //     }
            //     break;
            // }
            // case SOCKET_EVENT_TYPE.TRIGGER_ALERT: {
            //     const { callId } = data || {}; 

            //     console.log("new alert: ", data.state);
            //     if (data.callId === callId) {
            //         updateAlert(data.state?.value);
            //     }
            //     break
            // }
            case SOCKET_EVENT_TYPE.HOLD: {
                const holdStatus = data?.state?.value?.holdStatus;
                const holdTimes = data?.state?.value?.holdTimes;
                if (holdStatus && Array.isArray(holdTimes)) {
                    setHoldState((prev) => {
                        return {
                            ...prev,
                            holdStatus,
                            ...(holdStatus === HOLD_STATUS.CHANNEL_UNHOLD && {
                                holdDuration: getHoldDuration(holdTimes),
                            }),
                            holdingDuration: 0,
                            holdTotal: getHoldTotal(holdTimes),
                            holdTimes
                        }
                    })
                }
                break;
            }
            // case SOCKET_EVENT_TYPE.EMOTION_NEGATIVE_CUSTOMER: {
            //     const { emotionResult } = data;
            //     if (emotionResult) {
            //         setShowEmotionNegativeCustomer(true);
            //         setTimeout(() => {
            //             setShowEmotionNegativeCustomer(false);
            //         }, (alertContext?.maxNotiDisplayTime ?? DEFAULT_ALERT_TIME) * 1000);
            //     }
            //     break;
            // }
            case SOCKET_EVENT_TYPE.CUSTOMER_EMOTION: {
                const { value } = data.state;
                if (value?.status)
                    setCustomerEmotion(value)
                break;
            }
            case SOCKET_EVENT_TYPE.EMOTION_LABEL_UPDATE: {
                const { segmentId, emotionLabel } = data;
                if (segmentId && emotionLabel) {
                    setTranscriptions((prev) =>
                        prev.map((item) => ({
                            ...item,
                            ...(item.segmentId === segmentId && {
                                emotionLabel,
                            }),
                        }))
                    );
                }
                break;
            }
            default:
                break;
        }
    }

    useEffect(() => {
        contextRef.current = context;
    }, [context]);

    useEffect(() => {
        transcriptionsRef.current = transcriptions;
    }, [transcriptions]);

    useEffect(() => {
        if (context.currentCallDetail) {
            // init data
            const { currentCallDetail } = context;
            const segments = currentCallDetail?.segments || [];
            setTranscriptions(segments?.map(segment => {
                return {
                    segmentId: segment.id,
                    channel: segment.channel,
                    message: segment?.metadata?.transcript_norm || segment.transcriptNorm,
                    sentimentLabel: segment.sentimentLabel,
                    sentimentScore: segment.sentimentScore,
                    emotionLabel: segment.emotionLabel,
                }
            }));
            setAIChecklists(currentCallDetail?.aiChecklistOnCall || []);
            setAIGuidanceOnCalls(currentCallDetail?.aiGuidanceTagOnCall || []);
            setEndCall(currentCallDetail?.status === "end-call");

            const segmentOnTopicSearchSaveds = currentCallDetail.segments?.flatMap((segment: Segment) =>
                segment?.segmentsOnTopics.map((segmentsOnTopic: SegmentOnTopic) => ({
                    segmentId: segment.id,
                    topicId: segmentsOnTopic.topicId,
                    createdAt: segmentsOnTopic.createdAt,
                    segmentCreatedAt: segment.createdAt,
                    textSearch: segmentsOnTopic.textSearch,
                    tag: segmentsOnTopic.tag,
                    documentFAQ: segmentsOnTopic.documentFAQ || [],
                })) || []
            ) || [];
            setAIKnowledges(segmentOnTopicSearchSaveds);
            setAskGenAIs(currentCallDetail.askGenAIs || []);
            setHoldState({
                holdStatus: currentCallDetail.holdStatus ?? '',
                holdDuration: getHoldDuration(currentCallDetail.holdTimes ?? []),
                holdingDuration: getHoldingDuration(currentCallDetail.holdTimes ?? []),
                holdTotal: getHoldTotal(currentCallDetail.holdTimes ?? []),
                holdTimes: currentCallDetail.holdTimes || []
            })

            getAlertListFirstTime(currentCallDetail?.agentId || "");
        }
    }, [context.currentCallDetail])

    useEffect(() => {
        if (endCall) {
            setActiveTab(ACTIVE_TAB.SUMMARY);
        }
    }, [endCall]);

    useEffect(() => {
        if (socket) {
            socket.on("alert", onAlert);
            return () => {
                socket.off("alert", onAlert);
            };
        }
    }, [socket]);

    // Polling job to fetch missing emotionLabel
    useEffect(() => {
        if (!callId || endCall) return;

        const POLLING_INTERVAL = 5000; // 5 seconds
        const MAX_CONCURRENT_REQUESTS = 5; // Limit concurrent API calls

        const fetchMissingEmotionLabels = async () => {
            const segmentsWithoutEmotion = transcriptionsRef.current
                .filter(t =>
                    t.segmentId &&
                    !t.emotionLabel
                )
                .slice(0, MAX_CONCURRENT_REQUESTS);

            if (segmentsWithoutEmotion.length === 0) return;

            // Fetch in parallel
            const promises = segmentsWithoutEmotion.map(async (transcript) => {
                try {
                    const segment = await fetchSegmentById(transcript.segmentId!);
                    if (segment?.emotionLabel) {
                        return {
                            segmentId: transcript.segmentId!,
                            emotionLabel: segment.emotionLabel,
                        };
                    }
                } catch {
                    return null;
                }
                return null;
            });

            const results = await Promise.all(promises);
            const validResults = results.filter(r => r !== null);

            // Batch update state once
            if (validResults.length > 0) {
                const emotionMap = new Map(
                    validResults.map(r => [r!.segmentId, r!.emotionLabel])
                );
                setTranscriptions((prev) =>
                    prev.map((item) => {
                        if (!item.segmentId) return item;
                        const emotionLabel = emotionMap.get(item.segmentId);
                        return emotionLabel
                            ? { ...item, emotionLabel }
                            : item;
                    })
                );
            }
        };

        const intervalId = setInterval(fetchMissingEmotionLabels, POLLING_INTERVAL);

        // Initial fetch
        fetchMissingEmotionLabels();

        return () => {
            clearInterval(intervalId);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [callId, endCall]);

    return {
        ...context,
        endCall,
        activeTab,
        setActiveTab,
        transcriptions,
        aiGuidanceOnCalls,
        aiChecklists,
        aiKnowledges,
        askGenAIs,
        holdState,
        customerEmotion,
        alertListInCall,
        onSubmitAskGenAI,
        isOpenModalAskGenAI,
        setCustomerEmotion,
        setIsOpenModalAskGenAI,
        isLoadingAskGenAI,
        mutateAsyncEndSessionCall,
        isLoadingEndSessionCall,
    }
}





