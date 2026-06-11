import { VISUALIZE_CONFIG } from "@/constants/call-detail.constant";
import type { ShowFieldVisualize, SpeechInfo } from "../types/call.type";

interface FilterVisualizeProps {
  speechInfo: SpeechInfo;
  showFieldVisualize: ShowFieldVisualize;
  setShowFieldVisualize: (
    prev: (prev: ShowFieldVisualize) => ShowFieldVisualize
  ) => void;
}

const FilterVisualize: React.FC<FilterVisualizeProps> = ({
  speechInfo,
  showFieldVisualize,
  setShowFieldVisualize,
}) => {
  const handleToggleChart = (feild: string, isEnabled: boolean) => {
    setShowFieldVisualize((prev) => ({
      ...prev,
      [feild]: isEnabled,
    }));
  };

  return (
    <div className="flex gap-3 absolute right-7 bottom-1 z-10">
      {VISUALIZE_CONFIG[2]?.subData?.map((subData: any, index: number) => {
        const isEnabled =
          showFieldVisualize[subData.config as keyof ShowFieldVisualize];
        if (speechInfo[subData.config as keyof SpeechInfo].length === 0) {
          return null;
        }
        return (
          <button
            key={index}
            className="flex justify-center items-center gap-1"
            onClick={() => {
              handleToggleChart(subData.config, !isEnabled);
            }}
          >
            <div
              className="w-4 h-3"
              style={{ backgroundColor: subData.color }}
            ></div>
            <span
              className={`text-xs font-medium ${!isEnabled ? "line-through" : ""}`}
            >
              {subData.title}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default FilterVisualize;
