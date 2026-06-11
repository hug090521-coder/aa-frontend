import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useSocket } from "@/services/socket/useSocket";
import { Helmet } from "react-helmet-async";

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/shadcn/tabs";
import { Button } from "@/components/ui";
import { VscTriangleLeft, VscTriangleRight } from "react-icons/vsc";
import { Button as ButtonShadcn } from "@/components/shadcn/button";
import Loading from "@/components/shared/Loading";

import { cn } from "@/lib/utils";
import type {
  AskGenAI,
  SegmentOnTopic,
  SummaryHistory,
} from "@/entities/Call/types";
import { useCurrentUser } from "@/entities/User/service/userService";
import { useCmWorking } from "./lib/useCmWorking";
import { useSocketHandlers } from "./lib/useSocketHandler";
import { useGenesysEndCall } from "./lib/useGenesysEndCall";
import { useTranscriptManager } from "./lib/useTranscriptManager";
import CallInfo from "@/components/cm-working/CallInfo";
import CallStatus from "@/components/cm-working/CallStatus";
import KnowledgeCandidates from "@/components/cm-working/knowledge-candidates/KnowledgeCandidates";
import Transcriptions from "@/components/cm-working/transcriptions/Transcription";
import { ModalCreateAskGenAI } from "./ModalCreateAskGenAI";
import {
  askGenAI,
  useGetLastCallByAgent,
} from "@/entities/Call/service/callService";
import { AIChecklistOnCall } from "@/components/cm-working/ai-checklist/ui/AIChecklistOnCall";
import { useGenesysStatusByUserId } from "@/components/cm-working/transcriptions/service/cmWorkingService";
import { useIncallList } from "@/entities/SeatingManagement/service/seatService";
import { fetchFinishCall } from "./services/callService";
import { CallSummaryNew } from "@/components/cm-working/transcriptions/CallSummaryNew";
import { useCallSummaryNew } from "@/components/cm-working/transcriptions/lib/useCallSummaryNew";
import { formatGenesysStatus, getGenesysStatus } from "@/utils/genesysStatus";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { type HoldTime } from "@/entities/PresentationManagement/ui/components/DurationCall";
import { CM_WORKING_CALL_STATUS } from "./constants/cmworking.constant";
import { CALL_TRANSFER_TYPE } from "@/entities/CallHistory/types";
import { HOLD_STATUS } from "@/entities/SeatingManagement/constant/call";

const CMWorking = () => {
  const { t } = useTranslation();
  const { socket } = useSocket();
  const location = useLocation();

  // Lấy callId từ router state (nếu có)
  const callId = location.state?.callId || null;

  // User / dữ liệu bên ngoài
  const { data: agentData } = useCurrentUser();
  const { aiChecklistsActiveCurrent } = useCmWorking(); // (nếu dùng ở UI)
  const { data: fetchedGenesysStatus, isLoading: genesysStatusLoading, } = useGenesysStatusByUserId();
  const {
    data: incallListFetched,
    refetch: refetchIncallList,
    isLoading: incallListLoading,
    isFetching: incallListFetching
  } = useIncallList(agentData?.username || "");

  const { data: lastCall } = useGetLastCallByAgent([agentData?.id || ""], true);
  // =========================================================
  // 2) Local hooks: transcript/topic/checklist manager
  // =========================================================
  
  const [currentCallId, setCurrentCallId] = useState<string>(callId);
  const [callStatus, setCallStatus] = useState<string>(
    CM_WORKING_CALL_STATUS.FREE
  ); // finished, free

  const {
    uniqueTranscripts,
    setUniqueTranscripts,
    segmentOnTopicSearchs,
    setSegmentOnTopicSearchs,
    aiChecklistOnCalls,
    setAIChecklistOnCalls,
    dedupSegmentOnTopicSearchs,
  } = useTranscriptManager(currentCallId, callStatus);

  // =========================================================
  // 3) Local state theo domain
  // =========================================================
  // Call state
  const [currentCallData, setCurrentCallData] = useState<TCall>();
  const [holdStatus, setHoldStatus] = useState<{
    status: "hold" | "unhold";
    holdTimes: HoldTime[];
  }>();
  const [lastCallFetchedOnce, setLastCallFetchedOnce] = useState(false);

  // Genesys state
  const [genesysStatus, setGenesysStatus] = useState<string>("");

  // UI state
  const [activeTabResult, setActiveTabResult] = useState<string>("summary");
  const [activeTabTranscript, setActiveTabTranscript] =
    useState<any>("conversation");
  const [showCallDetails, setShowCallDetails] = useState(false);
  const [callInfos, setCallInfos] = useState<boolean>(true);
  const [isOpenModalAskGenAI, setIsOpenModalAskGenAI] = useState(false);

  // AskGenAI state
  const [isLoadingAskGenAI, setIsLoadingAskGenAI] = useState(false);
  const [askGenAIAnswer, setAskGenAIAnswer] = useState<AskGenAI[]>([]);
  const [canSummary, setCanSummary] = useState<boolean>(true); // Khi direct transfer call owner ko đc summary. Khi conference thì call owner mới đc summary

  // Refs
  const currentCallIdRef = useRef(currentCallId);

  // Helpers
  const {
    clearStateSummary,
    setSummaryEditByTemplates,
    setSummaries,
    setTemplateUsedSelected,
  } = useCallSummaryNew();

  // =========================================================
  // 4) Actions / handlers (UI actions)
  // =========================================================
  const onSubmitAskGenAI = useCallback(
    (message: string, onReset: () => void) => {
      setIsLoadingAskGenAI(true);
      setIsOpenModalAskGenAI(false);
      askGenAI(message, currentCallIdRef.current || "")
        .then((data: AskGenAI) => {
          setActiveTabTranscript("genAI");
          setAskGenAIAnswer((prev) => [data, ...prev]);
          onReset();
        })
        .finally(() => setIsLoadingAskGenAI(false));
    },
    []
  );

  const handleAskGenAI = useCallback(async () => {
    setIsOpenModalAskGenAI(true);
  }, []);

  const onClearAskGenAI = useCallback(() => {
    setAskGenAIAnswer([]);
  }, []);

  const toggleShowCallDetails = useCallback(() => {
    setShowCallDetails((v) => !v);
  }, []);

  const handleSetCallDetail = useCallback(
    (callDetail: TCall, incall: boolean = false) => {
      setCurrentCallId(callDetail.id);
      setCurrentCallData(callDetail);
      const segments = callDetail?.segments || [];
      const transcripts = segments.map((segment: TSegment) => ({
        status: true,
        content: segment?.metadata?.transcript_norm || segment.transcriptNorm,
        channel: segment.channel,
        sentiment: {
          label: segment.sentimentLabel,
          score: segment.sentimentScore,
        },
        emotionLabel: segment.emotionLabel,
        segmentId: segment.id,
        segmentCreatedAt: segment.createdAt,
        aiGuidanceTagOnSegments: segment.aiGuidanceTagOnSegment || [],
      }));
      setUniqueTranscripts(transcripts);

      const segmentOnTopicSearchSaveds = (callDetail.segments ?? []).flatMap(
        (segment: TSegment) =>
          Array.isArray(segment?.segmentsOnTopics)
            ? segment.segmentsOnTopics.map(
                (segmentsOnTopic: SegmentOnTopic) => ({
                  segmentId: segment.id,
                  topicId: segmentsOnTopic.topicId,
                  createdAt: segmentsOnTopic.createdAt,
                  segmentCreatedAt: segment.createdAt,
                  textSearch: segmentsOnTopic.textSearch,
                  tag: segmentsOnTopic.tag,
                  documentFAQ: segmentsOnTopic.documentFAQ || [],
                })
              )
            : []
      );

      setSegmentOnTopicSearchs(
        dedupSegmentOnTopicSearchs(segmentOnTopicSearchSaveds)
      );
      setAIChecklistOnCalls(callDetail?.aiChecklistOnCall || []);

      // Câu hỏi gần nhất hiện đầu tiên
      setAskGenAIAnswer(
        callDetail?.askGenAIs ? callDetail.askGenAIs.reverse() : []
      );

      // Clear summary
      setSummaries(callDetail.summaries || []);

      if (incall) {
        setHoldStatus({
          status: callDetail.holdStatus || "unhold",
          holdTimes: callDetail.holdTimes || [],
        });
      }
    },
    [
      dedupSegmentOnTopicSearchs,
      setAIChecklistOnCalls,
      setSegmentOnTopicSearchs,
      setSummaries,
      setUniqueTranscripts,
    ]
  );

  const { isShowEndcallBtn, setIsShowEndcallBtn } = useGenesysEndCall(
    agentData,
    fetchedGenesysStatus,
    lastCallFetchedOnce,
    setLastCallFetchedOnce,
    handleSetCallDetail
  );

  const handleFinishCall = useCallback(async () => {
    if (!agentData) return;
    await fetchFinishCall(agentData.id);
    setIsShowEndcallBtn(false);
    clearState(); // định nghĩa ở mục 5
  }, [agentData?.id, setIsShowEndcallBtn]);

  const handleGenerationComplete = useCallback(() => {
    setCallStatus(CM_WORKING_CALL_STATUS.FINISHED);
    setIsShowEndcallBtn(true);
    setActiveTabResult("summary");
    setHoldStatus(undefined);
  }, [setIsShowEndcallBtn, currentCallData]);

  // =========================================================
  // 5) Utilities: clear/reset state
  // =========================================================
  const clearState = useCallback(() => {
    setUniqueTranscripts([]);
    clearStateSummary();
    setAskGenAIAnswer([]);
    setAIChecklistOnCalls([]);
    setHoldStatus(undefined);
    setCurrentCallId("");
    setCurrentCallData(undefined);
    setCallStatus(CM_WORKING_CALL_STATUS.FREE);
    setCanSummary(true);
    setSegmentOnTopicSearchs([])
  }, [clearStateSummary, setAIChecklistOnCalls, setUniqueTranscripts]);

  // =========================================================
  // 6) Socket handlers (được ổn định bằng useCallback)
  // =========================================================
  const handleCallEventFromSocket = useCallback(
    (data: any) => {
      if (!data?.state) return;
      const { type, value } = data.state;

      switch (type) {
        case "add-call": {
          const newCallFromSocket = JSON.parse(value);
          if (newCallFromSocket.agentId === agentData?.id) {
            setCurrentCallId(newCallFromSocket.id);
          }
          break;
        }
        case "remove-call": {
          if (
            value?.agentId === agentData?.id &&
            value?.callId === currentCallIdRef.current
          ) {
            handleGenerationComplete();

            setCurrentCallData((prev) => ({
              ...(prev as TCall),
              holdStatus: HOLD_STATUS.CHANNEL_UNHOLD as "unhold",
              status: "end-call",
              holdDuration: value.callData.holdDuration,
              holdTimes: value.callData.holdTimes,
              end: value.callData.endTime,
            }));
          }
          break;
        }
        default:
          break;
      }
    },
    [agentData?.id, handleGenerationComplete]
  );

  const handleStatusGenesys = useCallback(
    (data: any) => {
      const genesysStatusData = getGenesysStatus(data);
      if (!genesysStatusData) return;
      if (genesysStatusData.userId === agentData?.id) {
        setGenesysStatus(genesysStatusData.displayStatus);
      }
    },
    [agentData?.id]
  );

  const handleAIChecklistUpdate = useCallback(
    (data: any) => {
      const { aiChecklistOnCallId } = data;
      setAIChecklistOnCalls((prev) =>
        prev.map((item) => ({
          ...item,
          ...(item.id === aiChecklistOnCallId && { completed: true }),
        }))
      );
    },
    [setAIChecklistOnCalls]
  );

  const handleAIGuidanceUpdate = useCallback(
    (data: any) => {
      const { segmentId, aiGuidanceTagOnSegments } = data;
      setUniqueTranscripts((prev) =>
        prev.map((item) => ({
          ...item,
          ...(item.segmentId === segmentId && { aiGuidanceTagOnSegments }),
        }))
      );
    },
    [setUniqueTranscripts]
  );

  const handleEmotionLabelUpdate = useCallback(
    (data: any) => {
      const { segmentId, emotionLabel } = data;
      setUniqueTranscripts((prev) =>
        prev.map((item) => ({
          ...item,
          ...(item.segmentId === segmentId && { emotionLabel }),
        }))
      );
    },
    [setUniqueTranscripts]
  );

  const handleHaveCallTransfer = useCallback((data: any) => {
    const { haveCallTransfer } = data;
    if (haveCallTransfer) {
      setCanSummary(false);
      setIsShowEndcallBtn(false);
      clearState();
    }
  }, []);

  const handleHoldStatus = useCallback((data: any) => {
    setHoldStatus({
      status: data.state.value.holdStatus,
      holdTimes: data.state.value.holdTimes,
    });
  }, []);

  const handleSearchTopic = useCallback(
    (data: any) => {
      setSegmentOnTopicSearchs((prev) =>
        dedupSegmentOnTopicSearchs([...prev, data])
      );
    },
    [dedupSegmentOnTopicSearchs, setSegmentOnTopicSearchs]
  );

  // Map event -> handler (dùng useMemo để giữ object ổn định)
  const socketHandlers = useMemo<Record<string, (data: any) => void>>(
    () => ({
      [SOCKET_EVENT_TYPE.EVENT]: handleCallEventFromSocket,
      [SOCKET_EVENT_TYPE.AGENT_STATUS_CHANGE]: handleStatusGenesys,
      [SOCKET_EVENT_TYPE.AI_CHECKLIST]: handleAIChecklistUpdate,
      [SOCKET_EVENT_TYPE.AI_GUIDANCE]: handleAIGuidanceUpdate,
      [SOCKET_EVENT_TYPE.SEARCH]: handleSearchTopic,
      [SOCKET_EVENT_TYPE.HOLD]: handleHoldStatus,
      [SOCKET_EVENT_TYPE.EMOTION_LABEL_UPDATE]: handleEmotionLabelUpdate,
      [SOCKET_EVENT_TYPE.HAVE_CALL_TRANSFER]: handleHaveCallTransfer,
    }),
    [
      handleCallEventFromSocket,
      handleStatusGenesys,
      handleAIChecklistUpdate,
      handleAIGuidanceUpdate,
      handleSearchTopic,
      handleHoldStatus,
      handleEmotionLabelUpdate,
      handleHaveCallTransfer,
    ]
  );

  // Đăng ký lắng nghe socket (hook riêng, không đổi logic)
  useSocketHandlers(socket, currentCallId, socketHandlers);

  // =========================================================
  // 7) Derived state / side-effects
  // =========================================================
  // Cập nhật genesysStatus từ fetchedGenesysStatus
  useEffect(() => {
    setGenesysStatus(formatGenesysStatus(fetchedGenesysStatus));
  }, [fetchedGenesysStatus]);

  // Tính callStatus từ genesysStatus + isShowEndcallBtn
  useEffect(() => {
    if (genesysStatus === genesysStatusDataList.interacting) {
      setCallStatus(CM_WORKING_CALL_STATUS.GENERATING);
    } else if (
      genesysStatus === genesysStatusDataList.afterCallWork &&
      isShowEndcallBtn
    ) {
      setCallStatus(CM_WORKING_CALL_STATUS.FINISHED);
    } else {
      setCallStatus(CM_WORKING_CALL_STATUS.FREE);
    }

    return () => {
      if (genesysStatus === genesysStatusDataList.afterCallWork) {
        clearState();
      }
    };
  }, [genesysStatus, isShowEndcallBtn]);

  const checkCanCallSummary = (call: TCall) => {
    console.log("checkCanCallSummary call", call);
    switch (call.callType) {
      case CALL_TRANSFER_TYPE.MAIN: {
        // 1. Call owner ko đc summary khi direct transfer
        // 2. Call owner lại đc summary khi conference
        const [transferCall] = call.transferCall || [];
        if (transferCall) {
          if (transferCall.callType === CALL_TRANSFER_TYPE.TRANSFER) {
            setCanSummary(false);
          } else {
            setCanSummary(true);
          }
        } else {
          setCanSummary(true);
        }
        break;
      }
      case CALL_TRANSFER_TYPE.TRANSFER:
        // Nếu là call transfer thì đc summary
        setCanSummary(true);
        break;
      case CALL_TRANSFER_TYPE.CONFERENCE:
        // Nếu là call conference thì không đc summary
        setCanSummary(false);
        break;
      default:
        break;
    }
  };

  // Init: nếu đang có call in-progress -> set chi tiết
  useEffect(() => {
    if (!incallListFetched || !agentData) return;

    const { results } = incallListFetched;
    const callDetail = results.find((item) => item.agentId === agentData.id);

    if (!callDetail) return;

    setCallStatus(CM_WORKING_CALL_STATUS.GENERATING);
    handleSetCallDetail(callDetail, true);
  }, [incallListFetched, handleSetCallDetail, agentData]);

  // Giữ currentCallIdRef luôn khớp; và refetch list khi callId thay đổi
  useEffect(() => {
    currentCallIdRef.current = currentCallId;
    if (currentCallId) {
      refetchIncallList();
    }
  }, [currentCallId, refetchIncallList]);

  useEffect(() => {
    if (!lastCall || lastCall.length === 0) return;

    const callItem = lastCall[0];
    setSummaries(callItem?.summaries || []);

    const summaryByTemplates = callItem?.summaries?.map((summary) => ({
      summaryId: summary.id,
      summaryNodes: Array.isArray(summary?.metadata)
        ? summary.metadata.map((node: any, index: number) => ({
            index,
            nodeName: node.nodeName,
            type: node.type,
            summary: node.display,
          }))
        : [],
    }));
    setSummaryEditByTemplates(summaryByTemplates || []);
    setTemplateUsedSelected(
      callItem?.summaries?.at(-1)?.summaryTemplateId || ""
    );
  }, [
    lastCall,
    setSummaryEditByTemplates,
    setTemplateUsedSelected,
    setSummaries,
  ]);

  return (
    <>
      <Helmet>
        <title>{`${t("cmWorking.title")} – Agent Assist`}</title>
      </Helmet>
      <ModalCreateAskGenAI
        open={isOpenModalAskGenAI}
        onOpenChange={setIsOpenModalAskGenAI}
        onSubmit={onSubmitAskGenAI}
      />
      <div className="flex h-[calc(100vh-168px)]">
        <div
          className={cn(
            "flex flex-col border border-gray-200 rounded-md bg-white h-full items-center w-1/3 min-w-[360px] overflow-hidden",
            !callInfos ? "hidden" : ""
          )}
        >
          {(genesysStatusLoading || incallListLoading || incallListFetching) ? (
            <div className="h-full w-full center">
              <Loading loading={true} />
            </div>
          ) : (
            <>
              <CallStatus
                callStatus={callStatus}
                holdStatus={holdStatus}
                genesysStatus={genesysStatus}
                callDetail={currentCallData}
              />
              {(callStatus === CM_WORKING_CALL_STATUS.FREE ||
                callStatus === CM_WORKING_CALL_STATUS.GENERATING) && (
                <div className="flex flex-col w-full flex-grow h-[300px]">
                  <CallInfo
                    showCallDetails={showCallDetails}
                    onToggleShowCallDetails={toggleShowCallDetails}
                    call={currentCallData}
                  />
                  <Transcriptions
                    callId={currentCallId}
                    callStatus={callStatus}
                    setUniqueTranscripts={setUniqueTranscripts}
                    uniqueTranscripts={uniqueTranscripts}
                    onAskGenAI={handleAskGenAI}
                    askGenAIAnswer={askGenAIAnswer}
                    isAskGenAiPending={isLoadingAskGenAI}
                    activeTab={activeTabTranscript}
                    raiseHand={currentCallData?.raiseHand?.isActive || false}
                    setActiveTab={setActiveTabTranscript}
                    onClearAskGenAI={onClearAskGenAI}
                  />
                </div>
              )}{" "}
              {callStatus === CM_WORKING_CALL_STATUS.FINISHED &&
                genesysStatus === genesysStatusDataList.afterCallWork && (
                  <div className="flex flex-col w-full flex-grow h-[300px]">
                    <div className="w-full p-2">
                      <ButtonShadcn
                        variant="primary"
                        className="text-[#FFFFFF] w-full"
                        disabled={!isShowEndcallBtn || !canSummary}
                        onClick={handleFinishCall}
                      >
                        {t("cmWorking.callStatusModal.endCall")}
                      </ButtonShadcn>
                    </div>
                    <Tabs
                      className="h-full flex flex-col mt-1"
                      defaultValue={activeTabResult}
                      onValueChange={setActiveTabResult}
                    >
                      <TabsList className="grid grid-cols-2">
                        <TabsTrigger value="summary">
                          {t("cmWorking.summaryModal.title")}
                        </TabsTrigger>
                        <TabsTrigger value="callInfo">
                          {t("cmWorking.postCallDetails")}
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent value="summary" className="flex-1">
                        {/* <CallSummary
                          uniqueTranscripts={uniqueTranscripts}
                          callId={currentCallId!}
                        /> */}
                        <CallSummaryNew
                          callId={currentCallId}
                          canSummary={canSummary}
                        />
                      </TabsContent>
                      <TabsContent
                        value="callInfo"
                        forceMount={true}
                        hidden={activeTabResult !== "callInfo"}
                        className="h-full"
                      >
                        <div className="flex flex-col h-full">
                          <CallInfo
                            showCallDetails={showCallDetails}
                            onToggleShowCallDetails={toggleShowCallDetails}
                            call={currentCallData}
                          />
                          <Transcriptions
                            callId={currentCallId}
                            callStatus={callStatus}
                            setUniqueTranscripts={setUniqueTranscripts}
                            uniqueTranscripts={uniqueTranscripts}
                            onAskGenAI={handleAskGenAI}
                            askGenAIAnswer={askGenAIAnswer}
                            isAskGenAiPending={isLoadingAskGenAI}
                            activeTab={activeTabTranscript}
                            raiseHand={
                              currentCallData?.raiseHand?.isActive || false
                            }
                            setActiveTab={setActiveTabTranscript}
                            onClearAskGenAI={onClearAskGenAI}
                          />
                        </div>
                      </TabsContent>
                    </Tabs>
                  </div>
                )}
            </>
          )}
        </div>
        <Button
          size="xs"
          icon={callInfos ? <VscTriangleLeft /> : <VscTriangleRight />}
          className={`justify-self-center mr-1 self-center h-10 ${
            callInfos ? "" : "-ml-5"
          }`}
          onClick={() => setCallInfos(!callInfos)}
        />
        <KnowledgeCandidates
          loading={genesysStatusLoading || incallListLoading || incallListFetching}
          segmentOnTopicSearchs={segmentOnTopicSearchs}
          status={callStatus}
        />
        <AIChecklistOnCall
          aiChecklists={
            callStatus === CM_WORKING_CALL_STATUS.FREE
              ? aiChecklistsActiveCurrent
              : aiChecklistOnCalls
          }
        />
      </div>
    </>
  );
};

export default CMWorking;
