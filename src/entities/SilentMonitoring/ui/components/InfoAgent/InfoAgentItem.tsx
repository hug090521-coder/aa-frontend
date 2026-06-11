import { useToast } from "@/hooks/use-toast";
import { onCopyText } from "@/utils/util";
import { useTranslation } from "react-i18next";
import { IoCopyOutline } from "react-icons/io5";

type Props = {
    label?: string;
    value: string | number | JSX.Element;
    icon?: JSX.Element;
    content?: string | number | JSX.Element;
    rawContent?: string | number;
    btnCopy?: boolean;
}

export const InfoAgentItem = ({
    label,
    value,
    icon,
    content,
    rawContent,
    btnCopy,
}: Props) => {
    const { t } = useTranslation();
    const { toast } = useToast();

    return (
        <div
            className="w-full flex items-center justify-between text-xs"
        >
            <div className="flex items-center">
                {icon && icon}
                {label &&
                    <span>
                        {label}
                    </span>
                }
                :
                {value}
            </div>
            <div className="flex items-center gap-1 text-black">
                {content && content}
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
