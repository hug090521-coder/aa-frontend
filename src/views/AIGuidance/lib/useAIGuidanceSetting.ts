import useTranslation from '@/utils/hooks/useTranslation';
import { zodResolver } from '@hookform/resolvers/zod';
import { capitalize } from 'lodash';
import { useMemo } from 'react'
import { useForm } from 'react-hook-form';
import { z } from 'zod';
const defaultValues = {
    id: "",
    type: undefined,
    name: "",
    signal: undefined,
    keywords: [],
    role: undefined,
    description: "",
    condition: null,
    emotion: null,
    sentimentScore: null,
    emotionScore: null,
};

const useAIGuidanceSetting = () => {
    const { t } = useTranslation();

    const aiGuidanceSchema = useMemo(() => z
        .object({
            id: z.string().optional(),
            type: z.enum(["violation", "notice", "good-signal"], {
                required_error: t('aiGuidance.settingAiGuidance.errorMessage.tag.type'),
            }),
            name: z.string().min(1, { message: t('aiGuidance.settingAiGuidance.errorMessage.tag.name') }),
            signal: z.enum(["keyword", "emotion"], {
                required_error: t('aiGuidance.settingAiGuidance.errorMessage.tag.signal'),
            }),
            keywords: z.array(z.string()),
            role: z.enum(["customer", "agent"], {
                required_error: t('aiGuidance.settingAiGuidance.errorMessage.tag.channel'),
            }),
            description: z
                .string()
                .trim()
                .min(1, { message: t('aiGuidance.settingAiGuidance.errorMessage.tag.description.required') })
                .max(150, {
                    message: t('aiGuidance.settingAiGuidance.errorMessage.tag.description.maxLength', {
                        keyLength: 150
                    })
                }),
            emotion: z
                .enum(["positive", "negative"])
                .nullable()
                .optional()
                .default(null),
            condition: z.enum(["and", "or"]).nullable().optional().default(null),
            sentimentScore: z.number().min(0.1, { message: t('aiGuidance.settingAiGuidance.errorMessage.tag.emotion.limited') }).max(1, { message: t('aiGuidance.settingAiGuidance.errorMessage.tag.emotion.limited') }).nullable().optional().default(null),
            emotionScore: z.number().min(0.1, { message: t('aiGuidance.settingAiGuidance.errorMessage.tag.emotion.limited') }).max(1, { message: t('aiGuidance.settingAiGuidance.errorMessage.tag.emotion.limited') }).nullable().optional().default(null),
        })
        .superRefine((data, ctx) => {
            // Kiểm tra signal = "keyword"
            if (data.signal === "keyword" && data.keywords.length === 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    path: ["keywords"],
                    message: t('aiGuidance.settingAiGuidance.errorMessage.tag.keyword.required'),
                });
            }

            // Kiểm tra signal = "emotion"
            if (data.signal === "emotion") {
                if (!data.emotion) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ["emotion"],
                        message: t('aiGuidance.settingAiGuidance.errorMessage.tag.emotion.required'),
                    });
                } else if (data.emotion === "positive") {
                    if (data.sentimentScore === null) {
                        ctx.addIssue({
                            code: z.ZodIssueCode.custom,
                            path: ["sentimentScore"],
                            message:
                                t('aiGuidance.settingAiGuidance.errorMessage.tag.sentimentScore'),
                        });
                    }
                } else if (data.emotion === "negative") {
                    const fieldsToCheck = {
                        sentimentScore: "sentimentScore",
                        emotionScore: "emotionScore",
                    };
                    for (const [field, path] of Object.entries(fieldsToCheck)) {
                        if (data[field as keyof typeof data] === null) {
                            ctx.addIssue({
                                code: z.ZodIssueCode.custom,
                                path: [path],
                                message: t('aiGuidance.settingAiGuidance.errorMessage.tag.notNull', {
                                    path: t(`aiGuidance.settingAiGuidance.createTag.emotionCondition.${path}`)
                                }),
                            });
                        }
                    }
                }
            }

            // Kiểm tra type = "good-signal"
            if (data.type === "good-signal") {
                if (
                    data.signal === "emotion" &&
                    (data.role === "agent" || data.emotion === "negative")
                ) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ["emotion"],
                        message:
                            t('aiGuidance.settingAiGuidance.errorMessage.tag.goodSignal'),
                    });
                }
            }
            if (data.type === "violation" || data.type === "notice") {
                if (data.signal === "emotion" && data.emotion !== "negative") {
                    const typeText =
                        data.type === "violation" ? t('aiGuidance.settingAiGuidance.createTag.signal.type.violation') : t('aiGuidance.settingAiGuidance.createTag.signal.type.notice');
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        path: ["emotion"],
                        message: t('aiGuidance.settingAiGuidance.errorMessage.tag.negative', {
                            typeText
                        }),
                    });
                }
            }
        }), [t])

    type AiGuidanceSchema = z.infer<typeof aiGuidanceSchema>;

    const aiGuidanceMethods = useForm<AiGuidanceSchema>({
        resolver: zodResolver(aiGuidanceSchema),
        defaultValues,
    })
    return { aiGuidanceMethods, defaultValues }
}

export default useAIGuidanceSetting