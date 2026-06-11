import { FiFrown, FiMeh, FiSmile } from "react-icons/fi";
import { SENTIMENT_COLOR, SENTIMENT_LABEL } from "../types";
import { useCallback } from "react";
import { onCopyText, removeHtmlFromText } from "@/utils/util";
import useTranslation from "@/utils/hooks/useTranslation";
import { useToast } from "@/hooks/use-toast";

export const useTranscription = () => {

    const { t } = useTranslation();
    const { toast } = useToast();

    const getIconSegment = (sentimentlabel?: string) => {
        const className = `size-4 ${SENTIMENT_COLOR[sentimentlabel || ''] || 'text-gray-400'}`;
        switch (sentimentlabel) {
            case SENTIMENT_LABEL.POSITIVE:
                return <FiSmile className={className} />;
            case SENTIMENT_LABEL.NEUTRAL:
                return <FiMeh className={className} />;
            case SENTIMENT_LABEL.NEGATIVE:
                return <FiFrown className={className} />;
            default:
                return <FiMeh className={className} />;
        }
    }

    const onCopy = useCallback((text: string) => {
        onCopyText(removeHtmlFromText(text), toast, t);
    }, [t]);


    return {
        getIconSegment,
        onCopy,
    };
}