
import { VISUALIZE_BAR_GAP, VISUALIZE_BAR_HEIGHT, VISUALIZE_BAR_RADIUS, VISUALIZE_COLOR, VISUALIZE_CONFIG } from "@/constants/call-detail.constant";
import { type TimeSpeech } from "@/entities/Call/types";
import type { ShowFieldVisualize, SpeechFrame, } from "@/entities/CallHistoryDetail/types/call.type";
import useTranslation from "@/utils/hooks/useTranslation";
import { useRef, useEffect, memo, useState } from "react";
import { FaCaretRight } from "react-icons/fa";

type AudioVisualizeProps = {
  duration: number;
  showFieldVisualize: ShowFieldVisualize;
  timeSpeech: TimeSpeech;
};

function AudioVisualize({
  duration,
  showFieldVisualize,
  timeSpeech,
}: AudioVisualizeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const devicePixelRatio = window.devicePixelRatio || 1;

  const [visualizeHeight, setVisualizeHeight] = useState<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    // Get scale device
    const width = canvas.clientWidth * devicePixelRatio;
    const height = canvas.clientHeight * devicePixelRatio;
    setVisualizeHeight(height);

    // Update size following ratio of device
    canvas.width = width;
    canvas.height = height;

    // Update scale for context
    context.scale(devicePixelRatio, devicePixelRatio);
    const rate = duration / canvas.clientWidth;

    VISUALIZE_CONFIG.forEach((visualizeData, index) => {
      const y = calcPosYLabel(height, index);
      const width = canvasRef.current?.clientWidth || 0;

      if (index % 2 === 0) {
        context.fillStyle = "#f1f2f6";
        drawRoundedRect(context, 0, y, width, VISUALIZE_BAR_HEIGHT, VISUALIZE_BAR_RADIUS);
      } else {
        drawDashedLine(context, 0, width, y + VISUALIZE_BAR_HEIGHT / 2);
      }

      if (visualizeData?.subData?.length) {
        visualizeData.subData.forEach((subData: any) => {
          if (showFieldVisualize[subData.config as keyof ShowFieldVisualize]) {
            draw(context, {
              data: timeSpeech[subData.config as keyof TimeSpeech],
              rate,
              y,
              color: subData.color,
            });
          }
        });
      } else {
        draw(context, {
          data: timeSpeech[visualizeData.config as keyof TimeSpeech],
          rate,
          y,
          color: visualizeData.color,
        });
      }
    });
  }, [showFieldVisualize]);

  const draw = (
    context: CanvasRenderingContext2D,
    params: {
      data: SpeechFrame[];
      rate: number;
      y: number;
      color: string;
    }
  ) => {
    const { color, data, rate, y } = params;

    context.fillStyle = color;
    for (let i = 0; i < data.length; i++) {
      const frame = data[i];
      const w = (frame.end - frame.start) / rate;
      const x = frame.start / rate;
      if (frame.isNegative) {
        context.fillStyle = VISUALIZE_COLOR.negative;
      }
      // context.fillRect(x, y, w, VISUALIZE_BAR_HEIGHT);
      drawRoundedRect(context, x, y, w, VISUALIZE_BAR_HEIGHT, 1.5);
    }
  };

  const drawDashedLine = (
    ctx: CanvasRenderingContext2D,
    x1: number,
    x2: number,
    y: number
  ) => {
    const dashPattern = [2, 5];
    ctx.lineWidth = 1;
    ctx.strokeStyle = "#2f3542";
    ctx.beginPath();
    ctx.setLineDash(dashPattern);
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };



  const calcPosYLabel = (height: number, index: number): number => {
    let result: number = 0;
    switch (index) {
      case 0:
        result = height / (4 * devicePixelRatio);
        break;
      case 1:
        result = height / (4 * devicePixelRatio) + VISUALIZE_BAR_GAP;
        break;

      default:
        result = height / (4 * devicePixelRatio) + VISUALIZE_BAR_GAP * 2;
        break;
    }
    return result;
  };
  const { t } = useTranslation();

  return (
    <div className="flex w-full h-full absolute left-0 top-0 bg-white">
      <div className="flex flex-col h-full items-end w-28 pr-4">
        {VISUALIZE_CONFIG.map((item: any, index: number) => {
          return (
            <p
              className="flex items-center absolute -translate-y-1/4 translate-x-1.5 text-xs font-semibold select-none"
              style={{
                color: item.color,
                top: `${calcPosYLabel(visualizeHeight, index)}px`,
              }}
              key={index}
            >
              {t(`${item.title}`)}
              <FaCaretRight />
            </p>
          );
        })}
      </div>
      <canvas className="flex-grow h-full" ref={canvasRef} />
    </div>
  );
}

export default memo(AudioVisualize);

const drawRoundedRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) => {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arc(x + width - radius, y + radius, radius, Math.PI * 1.5, 0);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arc(x + width - radius, y + height - radius, radius, 0, Math.PI * 0.5);
  ctx.lineTo(x + radius, y + height);
  ctx.arc(x + radius, y + height - radius, radius, Math.PI * 0.5, Math.PI);
  ctx.lineTo(x, y + radius);
  ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
  ctx.closePath();
  ctx.fill();
  // ctx.stroke();
};
