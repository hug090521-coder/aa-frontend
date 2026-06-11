import { forwardRef } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../shadcn/tooltip";
import { cn } from "@/lib/utils";

interface Props extends Record<string, any> {
  children: React.ReactNode;
  title?: string;
  position?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
  render?: () => React.ReactNode;
}

const CustomTooltip = forwardRef<HTMLDivElement, Props>(
  (
    { children, title, position = "top", align = "center", className, render },
    ref
  ) => {
    return (
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
          <TooltipContent
            ref={ref}
            className={cn(className, 'z-[9999]')}
            side={position}
            align={align}
          >
            {render ? render() : <p className="text-xs font-normal">{title}</p>}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }
);

export default CustomTooltip;
