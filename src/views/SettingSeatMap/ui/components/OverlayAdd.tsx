import React from "react";
import { useViewport } from "@xyflow/react";
import { PiPlus } from "react-icons/pi";
import { cn } from "@/lib/utils";
import {
  GAP,
  GRID_HEIGHT,
  GRID_WIDTH,
  SIZE_AXIS,
} from "@/components/ui/utils/constants";

export const OverlayAdd: React.FC<{
  maxX: number;
  maxY: number;
  nodes: NodeFlow[];
  addNode: (position: { x: number; y: number }) => void;
}> = ({ maxX, maxY, nodes, addNode }) => {
  const { x: viewX, y: viewY, zoom } = useViewport();

  // Tạo một set các key "flowX-flowY" của tất cả node hiện tại (bao gồm cả khi đang drag)
  const nodePosSet = React.useMemo(() => {
    const s = new Set<string>();
    for (const n of nodes) {
      const key = `${n.position.x}-${n.position.y}`;
      s.add(key);
    }
    return s;
  }, [nodes]);

  // Với mỗi ô (col, row), tính flow coords cellX,cellY giống EditBackground:
  // Lưu ý: nếu col===0 || row===0 là hàng/cột trục, không vẽ icon
  const cells: { cellX: number; cellY: number }[] = [];

  for (let col = 0; col <= maxY; col++) {
    for (let row = 0; row <= maxX; row++) {
      const isFirstRow = row === 0;
      const isFirstCol = col === 0;

      if (isFirstRow || isFirstCol) continue; // chỉ vẽ icon trong ô thường

      let cellX: number;
      let cellY: number;

      // Tính flow-coords (chưa scale)
      if (row === 1 && col === 1) {
        // ô (1,1) ngay phía sau trục
        cellX = SIZE_AXIS + GAP;
        cellY = SIZE_AXIS + GAP;
      } else if (row === 1) {
        // hàng đầu thứ hai (row=1), col>1
        cellX = SIZE_AXIS + GAP + (col - 1) * GRID_WIDTH;
        cellY = SIZE_AXIS + GAP;
      } else if (col === 1) {
        // cột thứ hai (col=1), row>1
        cellX = SIZE_AXIS + GAP;
        cellY = SIZE_AXIS + GAP + (row - 1) * GRID_HEIGHT;
      } else {
        // ô nào khác (col>1,row>1)
        cellX = SIZE_AXIS + GAP + (col - 1) * GRID_WIDTH;
        cellY = SIZE_AXIS + GAP + (row - 1) * GRID_HEIGHT;
      }

      cells.push({ cellX, cellY });
    }
  }

  return (
    <>
      {cells.map(({ cellX, cellY }, idx) => {
        const key = `${cellX - SIZE_AXIS - GAP}-${cellY - SIZE_AXIS - GAP}`;
        const occupied = nodePosSet.has(key);
        // Chuyển flow-coords -> pixel-coords
        const screenX = (cellX + SIZE_AXIS / 2 + GAP / 2 + 4) * zoom + viewX;
        const screenY = cellY * zoom + viewY;

        // Icon “+” có kích 24×24 (ví dụ), phải offset cho nó nằm giữa
        const iconSize = 32;
        const half = (iconSize / 2) * zoom;

        return (
          <div
            key={`${cellX}-${cellY}-${idx}`}
            style={{
              position: "absolute",
              // Đặt icon sao cho tâm icon trùng với đỉnh ô
              left: screenX - half,
              top: screenY - half,
              zIndex: occupied ? 0 : 5,
            }}
            onClick={() => {
              addNode({
                x: cellX - SIZE_AXIS - GAP,
                y: cellY - SIZE_AXIS - GAP,
              });
            }}
            className={cn("bg-white rounded-full p-1 cursor-pointer")}
          >
            <div
              className="rounded-full border border-dashed border-[#1465FF] bg-white flex justify-center items-center"
              style={{ width: 24 * zoom, height: 24 * zoom }}
            >
              <PiPlus size={11 * zoom} className="text-blue-primary" />
            </div>
          </div>
        );
      })}
    </>
  );
};
