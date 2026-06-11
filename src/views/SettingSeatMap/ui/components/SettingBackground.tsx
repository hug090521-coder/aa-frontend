import { memo, type FC } from "react";
import { useViewport } from "@xyflow/react";
import useTranslation from "@/utils/hooks/useTranslation";

const SIZE_AXIS = 34;
const BLOCK_WIDTH = 130;
const BLOCK_HEIGHT = 138;
const gap = 8;
const gridWidth = BLOCK_WIDTH + gap;
const gridHeight = BLOCK_HEIGHT + gap;

export const SettingBackground: FC<
  Pick<SeatMapForm, "maxX" | "maxY">
> = memo(({ maxX, maxY }) => {
  const { x, y, zoom } = useViewport();
  const offsetX = x - (SIZE_AXIS + gap) * zoom;
  const offsetY = y - (SIZE_AXIS + gap) * zoom;
  const { t } = useTranslation();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      >
        {Array.from({ length: maxY + 1 }).map((_, col) =>
          Array.from({ length: maxX + 1 }).map((_, row) => {
            const isFirstRow = row === 0;
            const isFirstCol = col === 0;
            const backgroundColor =
              isFirstRow || isFirstCol ? "white" : "#1465FF0D";
            let width: number;
            let height: number;
            let offsetX: number;
            let offsetY: number;
            let borderRadius = 8;

            if (isFirstRow && isFirstCol) {
              // góc đầu tiên
              width = 37;
              height = 37;
              offsetX = 0;
              offsetY = 0;
              borderRadius = 0;
            } else if (isFirstRow) {
              // hàng đầu tiên: liền kề, no gap
              width = gridWidth;
              height = 37;
              offsetX = col === 0 ? 0 : 37 + (col - 1) * gridWidth;
              offsetY = 0;
              borderRadius = 0;
            } else if (isFirstCol) {
              // cột đầu tiên: liền kề, no gap
              width = 37;
              height = gridHeight;
              offsetX = 0;
              offsetY = row === 0 ? 0 : 37 + (row - 1) * gridHeight;
              borderRadius = 0;
            } else {
              // các ô còn lại, giữ gap 8px so với các block xung quanh
              width = BLOCK_WIDTH;
              height = BLOCK_HEIGHT;
              offsetX =
                col === 1
                  ? SIZE_AXIS + gap // col 1: ngay sau block đầu + 8px gap
                  : SIZE_AXIS + gap + (col - 1) * gridWidth;
              offsetY =
                row === 1
                  ? SIZE_AXIS + gap // row 1: ngay sau block đầu + 8px gap
                  : SIZE_AXIS + gap + (row - 1) * gridHeight;
            }

            return (
              <div
                key={`${col}-${row}`}
                style={{
                  position: "absolute",
                  left: offsetX,
                  top: offsetY,
                  width,
                  height,
                  border: "1px solid #E4E4E7",
                  backgroundColor,
                  borderRadius,
                  boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                }}
              >
                {isFirstRow && col !== 0 && (
                  <div className="flex justify-center items-center h-full text-black text-[13px]">
                    Y{col}
                  </div>
                )}
                {isFirstCol && row !== 0 && (
                  <div className="h-full flex justify-center items-center text-black text-[13px]">
                    X{row}
                  </div>
                )}
                {!isFirstCol && !isFirstRow && (
                  <div className="flex h-full">
                    <p className="font-medium text-black m-auto">
                      {t("settingSeatMap.seatMap.null")}
                    </p>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
});
