import React from "react";
import { useViewport } from "@xyflow/react";
import {
  BLOCK_HEIGHT,
  BLOCK_WIDTH,
  GAP,
  GRID_HEIGHT,
  GRID_WIDTH,
  SIZE_AXIS,
} from "@/components/ui/utils/constants";

export const CustomBackground: React.FC<Pick<SeatMap, "maxX" | "maxY">> = ({
  maxX,
  maxY,
}) => {
  const { x, y, zoom } = useViewport();
  const offsetX = x - (SIZE_AXIS + GAP) * zoom;
  const offsetY = y - (SIZE_AXIS + GAP) * zoom;

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          transform: `translate(${offsetX}px, ${offsetY}px) scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      >
        {Array.from({ length: maxY! + 1 }).map((_, col) =>
          Array.from({ length: maxX! + 1 }).map((_, row) => {
            const isFirstRow = row === 0;
            const isFirstCol = col === 0;
            const backgroundColor = isFirstRow || isFirstCol ? "white" : "";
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
              // hàng đầu tiên: liền kề, no GAP
              width = GRID_WIDTH;
              height = 37;
              offsetX = col === 0 ? 0 : 37 + (col - 1) * GRID_WIDTH;
              offsetY = 0;
              borderRadius = 0;
            } else if (isFirstCol) {
              // cột đầu tiên: liền kề, no GAP
              width = 37;
              height = GRID_HEIGHT;
              offsetX = 0;
              offsetY = row === 0 ? 0 : 37 + (row - 1) * GRID_HEIGHT;
              borderRadius = 0;
            } else {
              // các ô còn lại, giữ GAP 8px so với các block xung quanh
              width = BLOCK_WIDTH;
              height = BLOCK_HEIGHT;
              offsetX =
                col === 1
                  ? SIZE_AXIS + GAP // col 1: ngay sau block đầu + 8px GAP
                  : SIZE_AXIS + GAP + (col - 1) * GRID_WIDTH;
              offsetY =
                row === 1
                  ? SIZE_AXIS + GAP // row 1: ngay sau block đầu + 8px GAP
                  : SIZE_AXIS + GAP + (row - 1) * GRID_HEIGHT;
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
                className="bg-[#F4F4F5] "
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
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
