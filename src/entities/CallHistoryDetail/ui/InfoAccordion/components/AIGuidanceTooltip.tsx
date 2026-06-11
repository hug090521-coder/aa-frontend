import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/shadcn/tooltip";
import {
  aiGuidanceColor,
  aiGuidanceIcon,
  type AiGuidanceType,
} from "@/constants/ai-guidance";
import { formatMilliSeconds } from "@/utils/formatTime";
import React from "react";

type Props = {
  position?: "left" | "right" | "top" | "bottom";
  type: AiGuidanceType;
  name: string;
  createdAt: number;
  description: string;
  children: React.ReactNode;
};

export const AIGuidanceTooltip = ({
  position,
  type,
  name,
  createdAt,
  description,
  children,
}: Props) => {
  const Icon = aiGuidanceIcon[type];
  const tagColor = aiGuidanceColor[type];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent
          {...(position ? { side: position } : {})}
          className="bg-white border border-[#E4E4E7] shadow-md shadow-[#0000001A] rounded-md p-0 w-[280px] text-[#18181B] text-[13px]"
        >
          <div className="flex justify-between py-2 px-3 border-b border-[#E4E4E7] bg-[#F4F4F5]">
            <p className="flex items-center gap-1 font-medium">
              {Icon && <Icon className="size-4" style={{ color: tagColor }} />}
              <span>{name}</span>
            </p>
            <p className="text-[#71717A]">
              {formatMilliSeconds(createdAt, "yyyy/MM/dd HH:mm")}
            </p>
          </div>
          <div className="p-3">{description}</div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default AIGuidanceTooltip;
