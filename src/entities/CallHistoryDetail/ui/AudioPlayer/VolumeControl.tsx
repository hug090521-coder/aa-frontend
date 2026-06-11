import type WaveSurfer from "wavesurfer.js";
import { Volume1 } from "lucide-react";
import { Button } from "@/components/shadcn/button";
import { Slider } from "@/components/shadcn/slider";

type Props = {
  mediaPlayer: WaveSurfer | null;
};

function VolumeControl({ mediaPlayer }: Props) {
  const volume = mediaPlayer?.getVolume() || 1;
  return (
    <Button className="h-[35px]" variant="outline" size="sm">
      <Volume1 className="w-5 h-5 text-gray-700" />
      <Slider
        className="w-[120px] h-[3px]"
        min={0}
        max={100}
        step={1}
        defaultValue={[volume * 100]}
        onValueChange={(value: number[]) => {
          if (mediaPlayer) {
            mediaPlayer.setVolume(value[0] / 100);
          }
        }}
      />
    </Button>
  );
}

export default VolumeControl;
