import React, { useEffect, useRef, useState } from "react"; // Đổi tên type thành TWaveSurfer
import WaveSurfer from "wavesurfer.js";
import type { ShowFieldVisualize } from "../types/call.type";
import { Button } from "@/components/shadcn/button";
import CustomTooltip from "@/components/template/CustomTooltip";
import {
  LuLoaderCircle,
  LuPause,
  LuPlay,
  LuSearch,
  LuSkipBack,
  LuSkipForward,
} from "react-icons/lu";
import { convertSecondToHHMMSS } from "@/utils/formatTime";
import AudioVisualize from "@/entities/CallHistoryDetail/ui/AudioPlayer/AudioVisualize2";
import { type WarningLabel, type TimeSpeech } from "@/entities/Call/types";
import WarningLabelCallVisualize from "./AudioPlayer/WarningLabelCallVisualize";
import NoteCallVisualize from "./AudioPlayer/NoteVisualize/NoteCallVisualize";
import TakeNoteDialog from "./AudioPlayer/TakeNoteDialog";
import { MessageCircle, Volume1 } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { TNoteListFilted } from "../types/memo.type";
import { Slider } from "@/components/shadcn/slider";
import AudioPlayerSpeedRate from "./AudioPlayer/AudioPlayerSpeedRate";
import { PermissionCode } from "@/@types/users";
import { usePermissions } from "@/hooks/usePermissions";
import AIGuidanceTagVisualize from "./AudioPlayer/AIGuidanceTagVisualize";
import type { AIGuidanceTagOnSegmentType } from "@/components/cm-working/transcriptions/types";

interface AudioPlayerProps {
  callId?: string;
  url: string | undefined;
  mediaPlayer: WaveSurfer | null;
  duration: number;
  timeSpeech: TimeSpeech;
  warningLabel: WarningLabel[];
  aiguidanceTag: AIGuidanceTagOnSegmentType[],
  startTime: Date | null;
  memoData: TNoteListFilted[];
  setMediaPlayer: (value: WaveSurfer | null) => void;
  toggleSearch: () => void;
}

function AudioPlayer({
  callId,
  url,
  mediaPlayer,
  duration,
  timeSpeech,
  warningLabel,
  aiguidanceTag,
  startTime,
  memoData,
  setMediaPlayer,
  toggleSearch,
}: AudioPlayerProps) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const hasAddCommentPermission = hasPermission(PermissionCode.ADD_COMMENTS)
  const playerRef = useRef<WaveSurfer | null>(null);
  
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [isOpenNoteDialog, setIsOpenNoteDialog] = useState<boolean>(false);
  const [showFieldVisualize, setShowFieldVisualize] =
    useState<ShowFieldVisualize>({
      cross_talk_times: true,
      hold_times: true,
      silence_times: true,
    });

  useEffect(() => {
    if (url && !mediaPlayer) {
      setLoading(true);
      playerRef.current = WaveSurfer.create({
        container: "#waveform",
        height: 115,
        barWidth: 1,
        barHeight: 1,
        // barGap: null,
        mediaControls: false,
        // waveColor: "#777",
        // progressColor: "#3498db",
        waveColor: "transparent",
        progressColor: "transparent",
        hideScrollbar: true,
        cursorColor: "#2980b9",
      });

      playerRef.current.load(url);

      playerRef.current.on("ready", () => {
        setLoading(false);
      });

      playerRef.current.on("play", () => {
        setIsPlaying(true);
      });

      playerRef.current.on("pause", () => {
        setIsPlaying(false);
      });

      playerRef.current.on("error", (err: Error) => {
        console.error(err.message);
        setLoading(false);
      });

      playerRef.current.on("audioprocess", (time: number) => {
        setCurrentTime(time);
      });

      setMediaPlayer(playerRef.current);
    }

    return () => {
      playerRef.current?.destroy();
      mediaPlayer?.destroy();
      setMediaPlayer(null);
    };
  }, []);

  const togglePlayPause = () => {
    if (mediaPlayer?.isPlaying()) {
      mediaPlayer?.pause();
      setIsPlaying(false);
    } else {
      mediaPlayer?.play();
      setIsPlaying(true);
    }
  };

  const skipTime = (time: number) => {
    if (mediaPlayer) {
      mediaPlayer.skip(time);
    }
  };

  const handleOpenTakeNoteDialog = () => {
    if (mediaPlayer?.isPlaying()) togglePlayPause();

    setIsOpenNoteDialog(true);
  };

  return (
    <div className="w-full flex flex-col">
      <div className="relative h-[120px] pl-28 rounded-lg overflow-hidden">
        <div className="w-full h-full bg-neutral-50" id="waveform">
          <AudioVisualize
            duration={duration}
            showFieldVisualize={showFieldVisualize}
            timeSpeech={timeSpeech}
          />
        </div>
        <div className="absolute right-0 top-0 left-28 bottom-0 h-full">
          <div className="relative w-full h-full">
            {/* <WarningLabelCallVisualize
              duration={duration}
              timeSpeech={timeSpeech}
              warningLabel={warningLabel}
              startTime={startTime}
            /> */}
            <AIGuidanceTagVisualize
              duration={duration}
              aiguidanceTags={aiguidanceTag}
            />
            <NoteCallVisualize
              callId={callId || ""}
              duration={duration}
              memoData={memoData || []}
            />
          </div>
        </div>
        {/* <FilterVisualize
          speechInfo={speechInfo}
          showFieldVisualize={showFieldVisualize}
          setShowFieldVisualize={setShowFieldVisualize}
        /> */}
      </div>
      <div className="w-full h-[50px] border-t  flex items-center justify-between gap-1 px-2 bg-gray-50 rounded-b-lg">
        {/* controls */}
        <div className="h-full flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => skipTime(-5)}
            className="h-8"
          >
            <LuSkipBack className="w-4 h-4 text-dark-text-secondary" />
          </Button>
          <Button
            size="icon"
            onClick={() => togglePlayPause()}
            className="h-9 w-9 rounded-full bg-blue-primary"
            disabled={loading}
          >
            {isPlaying ? (
              <LuPause className="w-4 h-4" />
            ) : (
              <>
                {loading ? (
                  <LuLoaderCircle className="w-4 h-4 animate-spin" />
                ) : (
                  <LuPlay className="w-4 h-4" />
                )}
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => skipTime(5)}
            className="h-8"
          >
            <LuSkipForward className="w-4 h-4 text-dark-text-secondary" />
          </Button>

          {/* <AudioPlayerSpeedRate mediaPlayer={mediaPlayer} /> */}

          {/* time */}
          <div className="w-32">
            <span className="text-xs text-muted-foreground">
              {convertSecondToHHMMSS(currentTime)} /{" "}
              {convertSecondToHHMMSS(duration)}
            </span>
          </div>

          <div className="ml-3">
            {/* <VolumeControl mediaPlayer={mediaPlayer} /> */}
          </div>
        </div>

        {/* volume */}
        <div className="h-full flex items-center gap-1">
          <div className="mr-2 flex items-center gap-1 border border-[#E4E4E7] py-2 px-3 rounded-md">
            <Volume1 className="w-5 h-5 text-gray-700" />
            <Slider
              className="w-[150px] h-[3px]"
              min={0}
              max={100}
              step={1}
              defaultValue={[100]}
              onValueChange={(value: number[]) => {
                if (mediaPlayer) {
                  mediaPlayer.setVolume(value[0] / 100);
                }
              }}
            />
          </div>
          <AudioPlayerSpeedRate mediaPlayer={mediaPlayer} />
          <CustomTooltip title={t('callHistoryDetail.searchCallDetailPlaceholder')}>
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-[35px]"
              onClick={toggleSearch}
            >
              <LuSearch className="w-4 h-4" />
            </Button>
          </CustomTooltip>
          {
            hasAddCommentPermission && 
            <CustomTooltip title={t("callHistoryDetail.memo.dialog.title")}>
              <Button
                variant="outline"
                size="sm"
                className="text-xs h-[35px]"
                onClick={handleOpenTakeNoteDialog}
              >
                <MessageCircle className="w-4 h-4" />
              </Button>
            </CustomTooltip>
          }
        </div>
      </div>
      {
        hasAddCommentPermission && 
        <TakeNoteDialog
          callId={callId || ""}
          time={currentTime}
          duration={duration}
          open={isOpenNoteDialog}
          onOpen={setIsOpenNoteDialog}
        />
      }
    </div>
  );
}

export default AudioPlayer;
