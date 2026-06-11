import { useState, useEffect } from "react";
import { ChevronsUpDown } from "lucide-react";
import type WaveSurfer from "wavesurfer.js";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";
import { Button } from "@/components/shadcn/button";
import { MdSlowMotionVideo } from "react-icons/md";
import { LuSpeech } from "react-icons/lu";
import useTranslation from "@/utils/hooks/useTranslation";

interface Props {
  mediaPlayer: WaveSurfer | null;
}

function AudioPlayerSpeedRate({ mediaPlayer }: Props) {
  const { t } = useTranslation();
  const [speedRate, setSpeedRate] = useState<string>("1.0");
  useEffect(() => {
    if (mediaPlayer) {
      setSpeedRate(mediaPlayer.getPlaybackRate().toString());
    }
  }, [mediaPlayer]);

  const changeSpeedRate = (rate: string) => {
    const speed = parseFloat(rate);
    if (mediaPlayer) {
      setSpeedRate(rate);
      mediaPlayer.setPlaybackRate(speed);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="text-xs h-[35px]">
          <div className="flex items-center justify-between w-full gap-2">
            {/* <div className="flex items-center gap-1 text-dark-text-primary">
              <LuSpeech size={24} />
              <span className="text-[13px] select-none">{t("callHistoryDetail.playSpeed")}</span>
            </div> */}
              <LuSpeech size={24} />
            <div className="flex items-center">
              <p className="text-[13px]">{speedRate}x</p>
              <ChevronsUpDown className="w-4 h-4 ml-1" />
            </div>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-44">
        <DropdownMenuRadioGroup
          value={speedRate}
          onValueChange={changeSpeedRate}
        >
          <DropdownMenuRadioItem className="hover cursor-pointer" value="0.5">
            0.5x
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem className="hover cursor-pointer" value="1">
            1x
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem className="hover cursor-pointer" value="1.5">
            1.5x
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem className="hover cursor-pointer" value="2">
            2x
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem className="hover cursor-pointer" value="2.5">
            2.5x
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem className="hover cursor-pointer" value="3">
            3x
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default AudioPlayerSpeedRate;
