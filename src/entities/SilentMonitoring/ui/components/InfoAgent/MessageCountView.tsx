import { cn } from "@/lib/utils";
import { useMemo } from "react";

type Props = {
    count: number
}
export const MessageCountView = ({
    count,
}: Props) => {

    const isMoreThan10 = useMemo<boolean>(() => {
        if (count > 10) {
            return true;
        }
        return false
    }, [count]);

    return (
        <span className={cn(
            "flex absolute items-center justify-center top-0 right-0 rounded-full bg-red-600 text-white h-4 w-4 text-[9px] border border-white",
            isMoreThan10 && "h-[17px] w-[17px] text-[8px]"
        )} >
            {isMoreThan10
                ? '10+'
                : count
            }
        </span>
    )
}