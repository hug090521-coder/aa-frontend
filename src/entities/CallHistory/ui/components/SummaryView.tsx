
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover"
import { LuClipboardList } from "react-icons/lu"
import { useMemo, useState } from "react";
import useTranslation from "@/utils/hooks/useTranslation";
import { cn } from "@/lib/utils";

interface SummaryViewProps {
    content: string;
}


export const SummaryView = ({
    content,
}: SummaryViewProps) => {
    const { t } = useTranslation();

    const [open, setOpen] = useState(false);

    const contentDisplay = useMemo(() => {
        if (!content) {
            return t("common.noInfo");
        }
        return content;
    }, [t, content])

    return (
        <div
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
        >
            <Popover
                // onMouseEnter={() => setOpen(true)}
                // onMouseLeave={() => setOpen(false)}
                open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                    asChild

                >
                    <div className="rounded-full hover:bg-blue-100 p-1.5"
                    >
                        <LuClipboardList className="text-black" size={14} />
                    </div>
                </PopoverTrigger>
                <PopoverContent className="w-[18rem] p-0 border border-gray-300 " align="end">
                    <div className="flex w-full border-b border-gray-200 bg-gray-100 rounded-t-md p-2.5 gap-2 items-center justify-start">
                        <LuClipboardList className="text-black" size={15} />
                        <span className="text-black font-medium text-sm">
                            {t("callHistory.callHistoryTable.columnHeader.summary")}
                        </span>
                    </div>
                    <div
                        dangerouslySetInnerHTML={{ __html: contentDisplay }}
                        className={cn("text-xs p-2.5 overflow-y-auto max-h-64 whitespace-pre-wrap",
                            !content && "italic text-gray-400"
                        )} >
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}