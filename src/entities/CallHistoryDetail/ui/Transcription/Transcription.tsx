import { memo, useCallback, useEffect, useRef, useState } from "react";

import type WaveSurfer from "wavesurfer.js";
import throttle from "lodash/throttle";
import SegmentView from "@/entities/CallHistoryDetail/ui/Transcription/SegmentView";
import { LuMessagesSquare } from "react-icons/lu";
import { ScrollArea } from "@/components/shadcn/scroll-area";
import { type Segment } from "@/entities/Call/types";
import { useCallHistoryDetail } from "../../lib/useCallHistoryDetail";
import useTranslation from "@/utils/hooks/useTranslation";
import type { TNoteListFilted } from "../../types/memo.type";
import TransciptionSearch from "./TransciptionSearch";

type TranscriptionProps = {
  segments: Segment[];
  mediaPlayer: WaveSurfer | null;
  isShowSearch: boolean;
  agentPlayer: WaveSurfer | null;
  customerPlayer: WaveSurfer | null;
  memoData: TNoteListFilted[];
  closeSearch: () => void;
};

const MemoizedSentence = memo(SegmentView);

function Transcription({
  segments,
  mediaPlayer,
  isShowSearch,
  agentPlayer,
  customerPlayer,
  memoData,
  closeSearch,
}: TranscriptionProps) {
  const { t } = useTranslation();

  const { currentCallDetail } = useCallHistoryDetail();

  const transcriptRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState<number>(-1);

  // const [selectedSentence, setSelectedSentence] = useState<TSentence | null>(
  //   null
  // );
  const [searchWords, setSearchWords] = useState<string[]>([""]);
  // const [showReportDialog, setShowReportDialog] = useState(false);
  // const [showUpdateDialog, setShowUpdateDialog] = useState(false);

  // const playFrom = useCallback(
  //   (from?: number, end?: number) => {
  //     if (mediaPlayer) {
  //       mediaPlayer.play(from, end);
  //     }
  //   },
  //   [mediaPlayer]
  // );

  const playFrom = useCallback(
    (from?: number, end?: number) => {
      if (mediaPlayer) {
        mediaPlayer.play(from, end);
      } else if (agentPlayer && customerPlayer) {
        agentPlayer.play(from, end);
        customerPlayer.play(from, end);
      }
    },
    [mediaPlayer, agentPlayer, customerPlayer]
  );

  // const openReportDialog = (sentence: Segment) => {
  //   setSelectedSentence(sentence);
  //   setShowReportDialog(true);
  // };

  // const openUpdateDialog = (sentence: Segment) => {
  //   setSelectedSentence(sentence);
  //   setShowUpdateDialog(true);
  // };

  const render = () => {
    return (
      <div className="pb-2">
        {segments.map((segment, index) => {
          const memoInTranscript = memoData.find(
            (memo) => memo.time >= segment.start && memo.time <= segment.end
          );
          return (
            <MemoizedSentence
              key={segment.id}
              segment={segment}
              index={index}
              transcriptRefs={transcriptRefs}
              isHighlighted={index === currentSentenceIndex}
              agent={currentCallDetail?.agent}
              memoData={memoInTranscript}
              playFrom={playFrom}
              searchWords={searchWords}
              // openReportSentence={openReportDialog}
              // openUpdateDialog={openUpdateDialog}
            />
          );
        })}
      </div>
    );
  };

  useEffect(() => {
    let isScrolling = false;
    const throttledAudioProcess = throttle((time: number) => {
      const idx = segments.findIndex(
        (segment) => segment.start <= time && segment.end >= time
      );

      if (idx !== -1) {
        setCurrentSentenceIndex(idx);
        if (!isScrolling) {
          isScrolling = true;
          transcriptRefs.current[idx]?.scrollIntoView({
            behavior: "smooth",
          });
          isScrolling = false;
        }
      }
    }, 300);

    if (mediaPlayer) {
      mediaPlayer.on("audioprocess", throttledAudioProcess);
      return () => {
        mediaPlayer.un("audioprocess", throttledAudioProcess);
      };
    } else if (agentPlayer) {
      agentPlayer.on("audioprocess", throttledAudioProcess);
      return () => {
        agentPlayer.un("audioprocess", throttledAudioProcess);
      };
    }
  }, [mediaPlayer, agentPlayer]);

  useEffect(() => {
    if (!isShowSearch) {
      setSearchWords([""]);
    }
  }, [isShowSearch]);

  return (
    <div className="h-full">
      <div className="h-[52px] flex items-center gap-2 p-2 2xl:p-4 border-b">
        <LuMessagesSquare className="w-4 h-4 text-dark-text-primary" />
        <span className="text-dark-text-primary font-semibold text-sm">
          {t("callHistoryDetail.transcription")}
        </span>
      </div>
      {isShowSearch && (
        <TransciptionSearch
          segments={segments}
          transcriptRefs={transcriptRefs}
          searchWords={searchWords}
          setSearchWords={setSearchWords}
          setCurrentSentenceIndex={setCurrentSentenceIndex}
          closeSearchInput={closeSearch}
        />
      )}
      <ScrollArea
        className="px-2 2xl:px-4"
        style={{
          height: `calc(100% - ${isShowSearch ? 105 : 52}px)`,
        }}
      >
        {render()}
      </ScrollArea>
    </div>
  );
}

export default Transcription;
