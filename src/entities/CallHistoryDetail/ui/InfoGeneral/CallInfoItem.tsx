import { useToast } from "@/hooks/use-toast";
import { onCopyText } from "@/utils/util";
import { useTranslation } from "react-i18next";
import { IoCopyOutline } from "react-icons/io5";

type CallInfoItemType = {
    label: string;
    icon: JSX.Element;
    rawContent?: string;
    content: string | number | JSX.Element;
    btnCopy?: boolean;
}

export const CallInfoItem = ({
    label,
    icon,
    rawContent,
    content,
    btnCopy,
}: CallInfoItemType) => {
    const { t } = useTranslation();
    const { toast } = useToast();

    return (
        <div
            className="w-full flex items-center justify-between text-xs"
        >
            <div className="flex items-center gap-1 text-gray-500">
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
}
