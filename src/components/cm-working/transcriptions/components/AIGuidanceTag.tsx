import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { TbAlertOctagonFilled } from "react-icons/tb";
import { type IconType } from "react-icons/lib";
import { IoAlertCircle } from "react-icons/io5";
import { GoAlertFill } from "react-icons/go";
import { AI_GUIDANCE_TYPE } from "@/constants/ai-guidance";

type Props = {
    channel: string
    type: string
    name: string
    description: string
};

export const AIGuidanceTag = ({
    channel,
    type,
    name,
    description,
}: Props) => {

    const isCustomer = (channel === "customer");
    const isAgent = (channel === "agent");

    const isViolation = (type === AI_GUIDANCE_TYPE.VIOLATION);
    const isNotice = (type === AI_GUIDANCE_TYPE.NOTICE);
    const isGoodSignal = (type === AI_GUIDANCE_TYPE.GOOD_SIGNAL);

    const getIconAndColor = useMemo<{ icon: IconType | null, color: string }>(() => {
        const result: { icon: IconType | null, color: string } = {
            icon: null,
            color: "",
        };
        switch (type) {
            case AI_GUIDANCE_TYPE.NOTICE:
                result.icon = TbAlertOctagonFilled;
                result.color = "primary";
                break;
            case AI_GUIDANCE_TYPE.GOOD_SIGNAL:
                result.icon = IoAlertCircle;
                result.color = "success";
                break;
            case AI_GUIDANCE_TYPE.VIOLATION:
                result.icon = GoAlertFill;
                result.color = "error";
                break;
            default:
                break;
        }
        return result;
    }, [type])



    return (
        <div
            className={cn("mt-1 rounded-sm p-2 border border-gray-200 ",
                isCustomer && "ml-9 mr-4 border-l-4",
                isAgent && "ml-4 mr-9 border-r-4",
                isViolation && 'bg-red-50 border-red-200',
                (isViolation && isCustomer) && 'border-l-error',
                (isViolation && isAgent) && 'border-r-error',
                (isNotice && isCustomer) && 'border-l-primary',
                (isNotice && isAgent) && 'border-r-primary',
                (isGoodSignal && isCustomer) && 'border-l-success',
                (isGoodSignal && isAgent) && 'border-r-success',
            )}
        >
            <p className={cn("flex items-center gap-1 text-gray-500 ",
                isAgent && "justify-end"
            )}>
                {getIconAndColor.icon &&
                    <getIconAndColor.icon className={cn(`text-${getIconAndColor.color}`,
                        isCustomer && "order-1",
                        isAgent && "order-2",
                    )} />
                }
                <span className={cn("",
                    isCustomer && "order-2",
                    isAgent && "order-1",
                )}>
                    {name}
                </span>
            </p>

            <p className={cn("text-black mt-1",
                isAgent && "text-right"
            )}>
                {description}
            </p>
        </div>
    )
}