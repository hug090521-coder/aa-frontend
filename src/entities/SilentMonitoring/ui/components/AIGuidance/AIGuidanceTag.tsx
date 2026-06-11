import { cn, formatTimeHHmm } from "@/lib/utils";
import { useMemo } from "react";
import { TbAlertOctagonFilled } from "react-icons/tb";
import { type IconType } from "react-icons/lib";
import { IoAlertCircle } from "react-icons/io5";
import { GoAlertFill } from "react-icons/go";
import { AI_GUIDANCE_TYPE } from "@/constants/ai-guidance";
import { formatMilliSeconds } from "@/utils/formatTime";

type Props = {
    createdAt: number
    type: string
    name: string
    description: string
};

export const AIGuidanceTag = ({
    createdAt,
    type,
    name,
    description,
}: Props) => {
    const isViolation = (type === AI_GUIDANCE_TYPE.VIOLATION);
    const isNotice = (type === AI_GUIDANCE_TYPE.NOTICE);
    const isGoodSignal = (type === AI_GUIDANCE_TYPE.GOOD_SIGNAL);

    const Icon = useMemo<IconType | null>(() => {
        switch (type) {
            case AI_GUIDANCE_TYPE.NOTICE:
                return TbAlertOctagonFilled;
            case AI_GUIDANCE_TYPE.GOOD_SIGNAL:
                return IoAlertCircle;
            case AI_GUIDANCE_TYPE.VIOLATION:
                return GoAlertFill;
            default:
                return null;
        }
    }, [type])


    const mainColor = useMemo<string>(() => {
        switch (type) {
            case AI_GUIDANCE_TYPE.NOTICE:
                return "primary";
            case AI_GUIDANCE_TYPE.GOOD_SIGNAL:
                return "success";
            case AI_GUIDANCE_TYPE.VIOLATION:
                return "error";
            default:
                return "";
        }
    }, [type])



    return (
        <div>
            <p className="text-gray-500 text-xs">
                {formatMilliSeconds(new Date(createdAt))}
            </p>
            <div
                className={cn("mt-1 rounded-sm p-3 border border-l-4 border-gray-200 ",
                    isViolation && 'bg-red-50 border-red-200 border-l-error',
                    isNotice && 'border-l-primary',
                    isGoodSignal && 'border-l-success',
                )}
            >
                <p className={cn("flex items-center gap-1 text-gray-500 ",
                )}>
                    {Icon &&
                        <Icon className={cn(`text-${mainColor}`,
                        )} />
                    }
                    <span className={cn("",
                    )}>
                        {name}
                    </span>
                </p>

                <p className={cn("text-black mt-1",
                )}>
                    {description}
                </p>
            </div>
        </div>
    )
}