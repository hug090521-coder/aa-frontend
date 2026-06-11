import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { onCopyText } from "@/utils/util";
import { memo } from "react";
import { useTranslation } from "react-i18next";
import { IoCopyOutline } from "react-icons/io5";

type Props = {
    label: string;
    icon: JSX.Element;
    rawContent?: string;
    content: string | number | JSX.Element;
    btnCopy?: boolean;
    classname?: string;
}

export const InfoCallItem = memo(({
    label,
    icon,
    rawContent,
    content,
    btnCopy,
    classname
}: Props) => {
    const { t } = useTranslation();
    const { toast } = useToast();

    return (
        <div
            className="w-full flex items-center justify-between text-xs"
        >
            <div className={cn("flex items-center gap-1 text-gray-500", classname)}>
                {icon}
                <span>
                    {label}:
                </span>
            </div>
            <div className="flex items-center gap-1 text-black">
                {content}
                {btnCopy && (
                    <button
                        onClick={() => onCopyText(String(rawContent), toast, t)}
                        className="text-black"
                    >
                        <IoCopyOutline />
                    </button>
                )}
            </div>
        </div>
    );
})
