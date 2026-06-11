import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/shadcn/tooltip";
import { format } from "date-fns";
import {
  aiGuidanceColor,
  aiGuidanceIcon,
  type AiGuidanceType,
} from "@/constants/ai-guidance";
import AIGuidanceTooltip from "../InfoAccordion/components/AIGuidanceTooltip";

type Props = {
  isAgent: boolean;
  type: AiGuidanceType;
  name: string;
  createdAt: number;
  description: string;
};

export const AIGuidanceTagOnSegment = ({
  isAgent,
  type,
  name,
  createdAt,
  description,
}: Props) => {
  const Icon = aiGuidanceIcon[type];
  const tagColor = aiGuidanceColor[type];

  return (
    <AIGuidanceTooltip
      position={isAgent ? "left" : "right"}
      type={type}
      name={name}
      createdAt={createdAt}
      description={description}
    >
      <div className="mt-1 rounded-sm py-1 px-[6px] border border-[#E4E4E7] bg-[#F4F4F5]">
        <p
          className={cn(
            "flex items-center gap-1 text-[#18181B] text-[11px]",
            isAgent && "justify-end"
          )}
        >
          {Icon && <Icon className="size-3" style={{ color: tagColor }} />}
          <span>{name}</span>
        </p>
      </div>
    </AIGuidanceTooltip>
  );
};
