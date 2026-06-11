import { cn } from "@/lib/utils";
import { type AIGuidanceTagOnSegmentType } from "@/components/cm-working/transcriptions/types";
import { IoCaretDownSharp, IoCaretUpSharp } from "react-icons/io5";
import { aiGuidanceColor, aiGuidanceIcon } from "@/constants/ai-guidance";
import AIGuidanceTooltip from "../InfoAccordion/components/AIGuidanceTooltip";

type Props = {
  aiguidanceTags: AIGuidanceTagOnSegmentType[];
  duration: number;
};

type AITagProps = {
  title: string;
  description: string;
  tagType: "good-signal" | "violation" | "notice";
  createdAt: number;
  posXPercent: number;
  channel: string;
};

function AITag({
  title,
  description,
  tagType,
  createdAt,
  posXPercent,
  channel,
}: AITagProps) {
  const TagIcon = aiGuidanceIcon[tagType];
  const tagColor = aiGuidanceColor[tagType];

  return (
    <AIGuidanceTooltip
    //   position="bottom"
      type={tagType}
      name={title}
      createdAt={createdAt}
      description={description}
    >
      <div
        style={{
          left: `calc(100% * ${posXPercent})`,
          ...(channel === "agent" && { top: "4px" }),
          ...(channel === "customer" && { bottom: "4px" }),
          transform: "translateX(-50%)",
        }}
        className="absolute flex items-center justify-center z-[2]"
      >
        <div className="relative">
          <div className="bg-white rounded-sm border border-gray-300 py-0.5 px-1.5 flex items-center gap-1 ">
            <TagIcon
              className="w-3 h-3 flex-shrink-0"
              style={{ color: tagColor }}
            />
            <span className="text-black font-medium text-[10px] text-nowrap select-none">
              {title}
            </span>
          </div>
          <div
            className={cn(
              "absolute transform -translate-x-1/2 left-1/2",
              channel === "agent" && "-bottom-[9px]",
              channel === "customer" && "-top-[9px]"
            )}
          >
            {channel === "agent" ? (
              <IoCaretDownSharp className="text-black w-2.5" />
            ) : (
              <IoCaretUpSharp className="text-black w-2.5" />
            )}
          </div>
        </div>
      </div>
    </AIGuidanceTooltip>
  );
}

function AIGuidanceTagVisualize({ aiguidanceTags, duration }: Props) {
  const render = () => {
    if (!aiguidanceTags) return null;
    // console.log("duration: ", duration);
    return aiguidanceTags.map((tag) => {
      const { type, name, segment, createdAt, description } = tag;
      // console.log("start: ", segment.start);
      // console.log("end: ", segment.end);
      // console.log("percen: ", (segment.start + segment.end) / 2 / duration);
      // console.log("------------------------");
      const posXPercent = (segment?.start + segment?.end) / 2 / duration;
      const channel = segment?.channel;

      return (
        <AITag
          title={name}
          tagType={type as "good-signal" | "violation" | "notice"}
          posXPercent={posXPercent}
          channel={channel}
          createdAt={createdAt}
          description={description}
        />
      );
    });
  };

  return render();
}

export default AIGuidanceTagVisualize;
