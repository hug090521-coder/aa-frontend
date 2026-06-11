import Notice from "@/assets/svg/Notice";
import { Info, TriangleAlert } from "lucide-react";

export const AI_GUIDANCE_TYPE = {
    GOOD_SIGNAL: "good-signal",
    VIOLATION: "violation",
    NOTICE: "notice"
} as const

export type AiGuidanceType = typeof AI_GUIDANCE_TYPE[keyof typeof AI_GUIDANCE_TYPE];

export const aiGuidanceIcon: Record<AiGuidanceType, React.ComponentType<any>> = {
  "good-signal": Info,
  "violation": TriangleAlert,
  "notice": Notice,
} as const;

export const aiGuidanceColor: Record<AiGuidanceType, string> = {
  "good-signal": "#27AE60",
  "violation": "#EF4444",
  "notice": "#1465FF",
} as const;