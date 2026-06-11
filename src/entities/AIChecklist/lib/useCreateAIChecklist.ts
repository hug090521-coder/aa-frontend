import useTranslation from "@/utils/hooks/useTranslation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useCreateAIChecklistService } from "../service/createAIChecklistService";
import { AIChecklistMethod, AIChecklistType } from "../types";
import { CALL_TYPE } from "@/entities/CallHistory/types";



export const useCreateAIChecklist = () => {
    const { t } = useTranslation();

    const [keywordTyping, setKeywordTyping] = useState<string>("");
    const [keywords, setKeywords] = useState<string[]>([]);

    const createAIChecklistSchema = useMemo(() => {
        return z.object({
            name: z.string()
                .trim()
                .min(1, {
                    message: t("aiChecklist.errorMessage.required"),
                }),
            type: z.string(),
            method: z.string(),
            direction: z.string(),
            keywords: z.array(z.string()).min(1, {message: t("aiChecklist.errorMessage.keyword.required")})
        });
    }, [t])

    const createAIChecklistForm = useForm<z.infer<typeof createAIChecklistSchema>>({
        resolver: zodResolver(createAIChecklistSchema),
        defaultValues: {
            name: "",
            type: AIChecklistType.STATIC,
            method: AIChecklistMethod.AND,
            direction: CALL_TYPE.CALLIN,
            keywords: keywords,
        },
    });

    const {
        mutateAsync,
        isPending: isLoading,
    } = useCreateAIChecklistService();


    const typeOptions = useMemo(() => ([
        // Update theo BRD mặc định chỉ có thể tạo loại "Tĩnh"
        {
            value: AIChecklistType.STATIC,
            label: t("aiChecklist.type.static"),
        },
        // {
        //     value: AIChecklistType.DYNAMIC,
        //     label:  t("aiChecklist.type.dynamic"),
        // },
    ]), [t])

    const directionOptions = useMemo(() => ([
        {
            value: CALL_TYPE.CALLIN,
            label: t("aiChecklist.table.inbound"),
        },
        {
            value: CALL_TYPE.CALLOUT,
            label: t("aiChecklist.table.outbound"),
        },
    ]), [t])

    const methodOptions = useMemo(() => ([
        {
            value: AIChecklistMethod.AND,
            label: AIChecklistMethod.AND,
        },
        {
            value: AIChecklistMethod.OR,
            label: AIChecklistMethod.OR,
        },
    ]), [])

    const handleAddKeyword = (isClick: boolean = false, event?: React.KeyboardEvent<HTMLInputElement>) => {
        const trimmedKeyword = keywordTyping.trim();
        if (!trimmedKeyword) return;
        if (event?.key === 'Enter' || isClick) {
            if(keywords.includes(trimmedKeyword)) {
                return createAIChecklistForm.setError('keywords', { message: t("aiChecklist.errorMessage.keyword.duplicate") })
            }
            setKeywords(prev => [...prev, trimmedKeyword]);
            setKeywordTyping("");
        }
    };

    const handleRemoveKeyword = (index: number) => {
        setKeywords(prev => {
            const keywordsCopy = [...prev];
            keywordsCopy.splice(index, 1);
            return keywordsCopy;
        })

    }

    useEffect(() => {
        createAIChecklistForm.setValue("keywords", keywords);
    }, [keywords])


    return {
        mutateAsync,
        createAIChecklistForm,
        isLoading,
        typeOptions,
        methodOptions,
        directionOptions,
        keywordTyping,
        setKeywordTyping,
        handleAddKeyword,
        handleRemoveKeyword,
        keywords,
        setKeywords,
    }
}