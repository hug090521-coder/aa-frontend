import WaveSurfer from "wavesurfer.js";
import { type ShowFieldVisualize } from "../types/call.type";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/shadcn/button";
import {
  LuLoaderCircle,
  LuPause,
  LuPlay,
  LuSearch,
  LuSkipBack,
  LuSkipForward,
} from "react-icons/lu";
import { convertSecondToHHMMSS } from "@/utils/formatTime";
import AudioVisualize from "./AudioPlayer/AudioVisualize2";
import type { WarningLabel, TimeSpeech } from "@/entities/Call/types";
import WarningLabelCallVisualize from "./AudioPlayer/WarningLabelCallVisualize";
import NoteCallVisualize from "./AudioPlayer/NoteVisualize/NoteCallVisualize";
import TakeNoteDialog from "./AudioPlayer/TakeNoteDialog";
import type { TNoteListFilted } from "../types/memo.type";
import AudioPlayerSpeedRate from "./AudioPlayer/AudioPlayerSpeedRate";
import CustomTooltip from "@/components/template/CustomTooltip";
import { MessageCircle, Volume1 } from "lucide-react";
import { Slider } from "@/components/shadcn/slider";
import { useTranslation } from "react-i18next";
import { PermissionCode } from "@/@types/users";
import { usePermissions } from "@/hooks/usePermissions";

interface Props {
  callId?: string;
  agentAudioUrl: string | undefined;
  customerAudioUrl: string | undefined;
  mediaPlayer: WaveSurfer | null;
  duration: number;
  timeSpeech: TimeSpeech;
  warningLabel: WarningLabel[];
  startTime: Date | null;
  memoData: TNoteListFilted[];
  setAgentPlayer: (value: WaveSurfer | null) => void;
  setCustomerPlayer: (value: WaveSurfer | null) => void;
  toggleSearch: () => void;
}

export const MultipleAudioPlayer = ({
  callId,
  agentAudioUrl,
  customerAudioUrl,
  mediaPlayer,
  duration,
  timeSpeech,
  warningLabel,
  startTime,
  memoData,
  setAgentPlayer,
  setCustomerPlayer,
  toggleSearch,
}: Props) => {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const agentPlayerRef = useRef<WaveSurfer | null>(null);
  const customerPlayerRef = useRef<WaveSurfer | null>(null);
  const hasAddCommentPermission = hasPermission(PermissionCode.ADD_COMMENTS)

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);

  const [isReady, setIsReady] = useState({ agent: false, customer: false });
  const [isOpenNoteDialog, setIsOpenNoteDialog] = useState<boolean>(false);
  const [showFieldVisualize, setShowFieldVisualize] =
    useState<ShowFieldVisualize>({
      cross_talk_times: true,
      hold_times: true,
      silence_times: true,
    });

  const handleOpenTakeNoteDialog = () => {
    // if (mediaPlayer?.isPlaying()) togglePlayPause();

    setIsOpenNoteDialog(true);
  };

  const togglePlayPause = () => {
    if (isPlaying) {
      agentPlayerRef.current?.pause();
      customerPlayerRef.current?.pause();
    } else {
      agentPlayerRef.current?.play();
      customerPlayerRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };

  const skipTime = (time: number) => {
    if (agentPlayerRef.current && customerPlayerRef.current) {
      agentPlayerRef.current.skip(time);
      customerPlayerRef.current.skip(time);
    }
  };

  useEffect(() => {
    if (agentAudioUrl && customerAudioUrl) {
      setLoading(true);
      agentPlayerRef.current = WaveSurfer.create({
        container: "#waveform",
        height: 115,
        barWidth: 1,
        barHeight: 1,
        mediaControls: false,
        waveColor: "transparent",
        progressColor: "transparent",
        hideScrollbar: true,
        cursorColor: "#2980b9",
      });
      customerPlayerRef.current = WaveSurfer.create({
        container: "#customer-waveform",
      });

      agentPlayerRef.current.load(agentAudioUrl);
      customerPlayerRef.current.load(customerAudioUrl);

      agentPlayerRef.current.on("ready", () => {
        setIsReady((prev) => ({ ...prev, agent: true }));
      });
      customerPlayerRef.current.on("ready", () =>
        setIsReady((prev) => ({ ...prev, customer: true }))
      );

      agentPlayerRef.current.on("play", () => {
        setIsPlaying(true);
      });
      agentPlayerRef.current.on("pause", () => {
        setIsPlaying(false);
      });
      agentPlayerRef.current.on("click", () => {
        const time = agentPlayerRef.current?.getCurrentTime();
        if (time) {
          setCurrentTime(time);
          customerPlayerRef.current?.setTime(time);
        }
      });

      agentPlayerRef.current.on("error", (err: Error) => {
        console.error("agent ", err.message);
      });
      customerPlayerRef.current.on("error", (err: Error) => {
        console.error("customer ", err.message);
      });

      agentPlayerRef.current.on("audioprocess", (time: number) => {
        setCurrentTime(time);
      });

      setAgentPlayer(agentPlayerRef.current);
      setCustomerPlayer(customerPlayerRef.current);
    }

    return () => {
      agentPlayerRef.current?.destroy();
      customerPlayerRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    if (isReady.agent && isReady.customer) {
      setLoading(false);
    }
  }, [isReady.agent, isReady.customer]);

  return (
    <div className="w-full flex flex-col">
      <div className="relative pl-28 rounded-lg overflow-hidden">
        <div className="w-full h-[120px] bg-neutral-50" id="waveform">
          {/* <div id="agent-waveform" className="hidden" /> */}
          <div id="customer-waveform" className="hidden" />
          <AudioVisualize
            duration={duration}
            showFieldVisualize={showFieldVisualize}
            timeSpeech={timeSpeech}
          />
          <WarningLabelCallVisualize
            duration={duration}
            timeSpeech={timeSpeech}
            warningLabel={warningLabel}
            startTime={startTime}
          />
          <NoteCallVisualize
            callId={callId || ""}
            duration={duration}
            memoData={memoData || []}
          />
        </div>
      </div>
      <div className="w-full h-[50px] border-t flex items-center justify-between gap-1 px-2 bg-gray-50 rounded-b-lg">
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
              <LuPause className="w-4 h-4 " />
            ) : (
              <>
                {loading ? (
                  <LuLoaderCircle className="w-4 h-4 animate-spin" />
                ) : (
                  <LuPlay className="w-4 h-4 " />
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
};
