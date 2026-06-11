import { useEffect, useState } from "react";
import Transcription from "./Transcription/Transcription";
import type WaveSurfer from "wavesurfer.js";
import AudioPlayer from "./AudioPlayer";
import CallInfoGeneral from "./InfoGeneral/CallInfoGeneral";
import CallInfoDetailAccordion from "./InfoAccordion/CallInfoDetailAccordion";
import { mergeSentimentAndEmotionLabel, useCallHistoryDetail } from "../lib/useCallHistoryDetail";
import Loading from "@/components/shared/Loading";
import { MultipleAudioPlayer } from "./MultipleAudioPlayer";
import { useMemosByCallId } from "../service/memoService";
import type { TNoteListFilted, TMemoList } from "../types/memo.type";
import type { SpeechFrame } from "../types/call.type";
import { cn } from "@/lib/utils";
import { BsListCheck } from "react-icons/bs";
import _ from "lodash";
import { EmotionLabel, type Sentiment } from "@/entities/Call/types";
import { useUpdateSentimentCallById } from "@/entities/Call/service/callService";

const timeSpeechDefault = {
  agent: [],
  customer: [],
  silenceTimes: [],
};
export function CallHistoryDetail() {
  const {
    currentCallDetail,
    isLoadingCurrentCallDetail,
  } = useCallHistoryDetail();
  const { data: memoData } = useMemosByCallId(
    currentCallDetail?.id || ""
  );
  const { mutate: updateSentimentCall } = useUpdateSentimentCallById()

  const [notesDataFilted, setNotesDataFilted] = useState<TNoteListFilted[]>([]);
  const [agentPlayer, setAgentPlayer] = useState<WaveSurfer | null>(null);
  const [customerPlayer, setCustomerPlayer] = useState<WaveSurfer | null>(null);
  const [mediaPlayer, setMediaPlayer] = useState<WaveSurfer | null>(null);
  const [showSearchConversation, setShowSearchConversation] =
    useState<boolean>(false);
  const [isShowInfoGeneral, setisShowGeneralInfo] = useState<boolean>(true)

  const onToggleShowInfoGeneral = () => {
    setisShowGeneralInfo(prev => !prev);
  }

  const toggleSearchConversation = (): void => {
    setShowSearchConversation(!showSearchConversation);
  };

  function filterNotesBySpeechData(
    noteData: TMemoList[],
    speechData: SpeechFrame[],
    channel: "agent" | "customer" | "silence"
  ): TNoteListFilted[] {
    return speechData
      .map((speech) => {
        const filteredNotes = noteData.filter(
          (memo) =>
            memo.time !== undefined &&
            memo.time >= speech.start &&
            memo.time <= speech.end
        );

        // Calculate avarage of time
        const averageTime = (speech.start + speech.end) / 2;

        return {
          time: averageTime,
          data: filteredNotes,
          channel,
        };
      })
      .filter((result) => result.data.length > 0);
  }

  useEffect(() => {
    if (!memoData || !currentCallDetail?.timeSpeech) return;

    // Filter notes by speech data
    const speechData = currentCallDetail?.timeSpeech || timeSpeechDefault;

    const { agent, customer, silenceTimes } = speechData;
    const allSpeechData = [
      { data: agent, channel: "agent" as const },
      { data: customer, channel: "customer" as const },
      { data: silenceTimes, channel: "silence" as const },
    ];

    const filteredNotes = allSpeechData.reduce((acc, { data, channel }) => {
      const filtered = filterNotesBySpeechData(memoData, data, channel);

      // Use Set to store existing memo ids
      const existingIds = new Set(
        acc.flatMap((item) => item.data.map((memo) => memo.id))
      );

      // Filter before add to list
      const uniqueFiltered = filtered
        .map((item) => ({
          ...item,
          data: item.data.filter((memo) => !existingIds.has(memo.id)),
        }))
        .filter((item) => item.data.length > 0);

      return [...acc, ...uniqueFiltered];
    }, [] as TNoteListFilted[]);

    setNotesDataFilted(filteredNotes);
  }, [memoData, currentCallDetail?.timeSpeech]);

  useEffect(() => {
    if(!currentCallDetail || !currentCallDetail.segments) return;
    const sentimentCall: {agent: Sentiment[], customer: Sentiment[]} = { agent: [], customer: [] };

    const segmentWithMergedEmotion = currentCallDetail.segments.map(segment => ({
      channel: segment.channel,
      mergedEmotionLabel: mergeSentimentAndEmotionLabel(segment.sentimentLabel, segment.emotionLabel),
    }));
    const groupedByChannel = _.groupBy(segmentWithMergedEmotion, seg => seg.channel ||  'unknown');

    const toArray = (items: typeof segmentWithMergedEmotion) =>
      _.map(
        _.countBy(items, seg => seg.mergedEmotionLabel || 'unknown'),
        (total, label) => ({ label, total })
    ) as Sentiment[];

    sentimentCall.agent = toArray(groupedByChannel.agent || []);
    sentimentCall.customer = toArray(groupedByChannel.customer || []);

    const counts = _.countBy(groupedByChannel.customer, 'mergedEmotionLabel');
    const negativeCustomer = currentCallDetail.sentiments?.customer?.find(sen => sen.label === EmotionLabel.NEGATIVE)
    const positiveCustomer = currentCallDetail.sentiments?.customer?.find(sen => sen.label === EmotionLabel.POSITIVE)
    
    if(counts.negative !== negativeCustomer?.total || counts.positive !== positiveCustomer?.total) {
      updateSentimentCall({id: currentCallDetail.id, sentiments: sentimentCall})
    }
    
  },[currentCallDetail?.segments])

  if (isLoadingCurrentCallDetail) {
    // || loadingMergeAudio
    return <Loading loading={true} />;
  }

  return (
    <div className="space-y-2">
      <div className="w-full h-[172px] border rounded-md bg-white overflow-hidden">
        {currentCallDetail?.audioUrl ? (
          <AudioPlayer
            callId={currentCallDetail?.id}
            memoData={notesDataFilted}
            url={currentCallDetail?.audioUrl}
            mediaPlayer={mediaPlayer}
            timeSpeech={currentCallDetail?.timeSpeech || timeSpeechDefault}
            duration={currentCallDetail?.duration || 0}
            warningLabel={currentCallDetail.warningLabel || []}
            aiguidanceTag={currentCallDetail.aiGuidanceTagOnCall || []}
            startTime={currentCallDetail.start}
            setMediaPlayer={setMediaPlayer}
            toggleSearch={toggleSearchConversation}
          />
        ) : (
          <MultipleAudioPlayer
            callId={currentCallDetail?.id}
            memoData={notesDataFilted}
            mediaPlayer={mediaPlayer}
            agentAudioUrl={currentCallDetail?.agentAudioUrl}
            customerAudioUrl={currentCallDetail?.customerAudioUrl}
            timeSpeech={currentCallDetail?.timeSpeech || timeSpeechDefault}
            duration={currentCallDetail?.duration || 0}
            warningLabel={currentCallDetail?.warningLabel || []}
            startTime={currentCallDetail?.start || null}
            setAgentPlayer={setAgentPlayer}
            setCustomerPlayer={setCustomerPlayer}
            toggleSearch={toggleSearchConversation}
          />
        )}
      </div>
      <div className="flex gap-2 h-[calc(100vh-382px)]">
        <div className={cn(isShowInfoGeneral ? "basis-[27.27%]" : "")}>
          {
            isShowInfoGeneral ?
              <CallInfoGeneral callDetail={currentCallDetail} onClose={onToggleShowInfoGeneral}/> :
              <button
                  onClick={onToggleShowInfoGeneral}
                  className="flex items-center justify-center h-10 w-10 rounded-full border border-gray-300 bg-white">
                  <BsListCheck color="black" size={18} />
              </button>
          }
        </div>
        <div className={cn("h-full border rounded-md bg-white overflow-hidden", isShowInfoGeneral ? "basis-[45.45%]" : "basis-[60%]")}>
          <Transcription
            segments={currentCallDetail?.segments || []}
            mediaPlayer={mediaPlayer}
            isShowSearch={showSearchConversation}
            agentPlayer={agentPlayer}
            customerPlayer={customerPlayer}
            memoData={notesDataFilted}
            closeSearch={toggleSearchConversation}
          />
        </div>
        <div className={cn("h-full border rounded-md bg-white overflow-hidden", isShowInfoGeneral ? "basis-[27.27%]" : "flex-grow")}>
          <CallInfoDetailAccordion callDetail={currentCallDetail} />
        </div>
      </div>
    </div>
  );
}
