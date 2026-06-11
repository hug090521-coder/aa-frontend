import useTranslation from "@/utils/hooks/useTranslation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AIChecklistMethod, AIChecklistType } from "../types";
import { useEditAIChecklistService } from "../service/editAIChecklistService";
import { CALL_TYPE } from "@/entities/CallHistory/types";



export const useEditAIChecklist = () => {
    const { t } = useTranslation();

    const [keywordTyping, setKeywordTyping] = useState<string>("");
    const [keywords, setKeywords] = useState<string[]>([]);

    const editAIChecklistSchema = useMemo(() => {
        return z.object({
            id: z.string(),
            name: z.string()
                .trim()
                .min(1, {
                    message: t("aiChecklist.errorMessage.required"),
                }),
            type: z.string(),
            method: z.string(),
            direction: z.string(),
            keywords: z.array(z.string()).min(1, {message: t("aiChecklist.errorMessage.keyword.required")}),
        });
    }, [t])

    const editAIChecklistForm = useForm<z.infer<typeof editAIChecklistSchema>>({
        resolver: zodResolver(editAIChecklistSchema),
        defaultValues: {
            id: "",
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
    } = useEditAIChecklistService();


    const handleAddKeyword = (isClick: boolean = false, event?: React.KeyboardEvent<HTMLInputElement>) => {
        const trimmedKeyword = keywordTyping.trim();
        if (!trimmedKeyword) return;
        if (event?.key === 'Enter' || isClick) {
            if(keywords.includes(trimmedKeyword)) {
                return editAIChecklistForm.setError('keywords', { message: t("aiChecklist.errorMessage.keyword.duplicate") })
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
        editAIChecklistForm.setValue("keywords", keywords);
    }, [keywords])


    return {
        mutateAsync,
        editAIChecklistForm,
        isLoading,
        keywordTyping,
        setKeywordTyping,
        handleAddKeyword,
        handleRemoveKeyword,
        keywords,
        setKeywords,
    }
}