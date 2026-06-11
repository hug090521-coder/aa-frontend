import { Button } from "@/components/shadcn/button";
import { useReactFlow } from "@xyflow/react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Minus,
  Plus,
} from "lucide-react";

const arrows = [
  { key: "left", icon: <ArrowLeft size={16} /> },
  { key: "right", icon: <ArrowRight size={16} /> },
  { key: "down", icon: <ArrowDown size={16} /> },
  { key: "up", icon: <ArrowUp size={16} /> },
];

const CustomControls = () => {
  const { zoomIn, zoomOut, setViewport, getViewport } = useReactFlow();
  const D = 100; // Khoảng cách di chuyển (pixel màn hình)

  const handlePan = (direction: Direction) => {
    const { x, y, zoom } = getViewport();
    const delta = D / zoom; // Chuyển đổi pixel màn hình sang đơn vị flow
    let newX = x;
    let newY = y;

    switch (direction) {
      case "left":
        newX += delta;
        break;
      case "right":
        newX -= delta;
        break;
      case "down":
        newY -= delta;
        break;
      case "up":
        newY += delta;
        break;
    }
    setViewport({ x: newX, y: newY, zoom }); // Đặt khung nhìn mới
  };
  return (
    <div className="flex gap-2">
      <div className="flex gap-[2px]">
        {arrows.map((arrow) => (
          <Button
            key={arrow.key}
            variant={"outline"}
            className="px-3 py-2 rounded-sm"
            onClick={() => handlePan(arrow.key as Direction)}
          >
            {arrow.icon}
          </Button>
        ))}
      </div>
      <div className="rounded-sm bg-white border border-[#E4E4E7] shadow-sm shadow-black/5 flex ">
        <button
          className="px-3 py-2 hover:bg-black/5 transition-all"
          onClick={() => zoomIn()}
        >
          <Plus size={16} />
        </button>
        <div className="w-px h-full bg-[#E4E4E7]" />
        <button className="px-3 py-2 hover:bg-black/5 transition-all">
          <Minus size={16} onClick={() => zoomOut()} />
        </button>
      </div>
    </div>
  );
};

export default CustomControls;
