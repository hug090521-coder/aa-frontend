

import { Button } from "@/components/shadcn/button"
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/shadcn/form"
import { Input } from "@/components/shadcn/input"
import { useEffect, useState, type FC } from "react"
import type { z } from "zod"
import { useEditConfigService } from "../../service/configService"
import type { EditAlertFormState } from "../../types"
import { errorHandler } from "@/helpers/errorHandler"
import { Notification, toast } from "@/components/ui"
import { Loader2 } from "lucide-react"
import useTranslation from "@/utils/hooks/useTranslation"
import useConfigEmotion from "./ConfigKeywords/lib/useConfigEmotion"

type Props = {
    configId: string
    metadata: any
}

export const ConfigEmotion: FC<Props> = ({ configId, metadata }) => {
    const { t } = useTranslation();

    const { form, configEmotionSchema } = useConfigEmotion(metadata)

    const [isLoading, setIsLoading] = useState(false);

    const {
        mutateAsync,
        isPending,
        isSuccess,
    } = useEditConfigService();

    const onSubmit = async (data: z.infer<typeof configEmotionSchema>) => {
        setIsLoading(true);
        const editAlert: EditAlertFormState = {
            id: configId,
            metadata: JSON.stringify(data)
        }
        mutateAsync(editAlert)
            .then(() => toast.push(
                <Notification
                    // title={t("success")}
                    type={'success'}
                >
                    {t("emotionTab.saveSuccess")}
                </Notification>
            ))
            .catch((e) => errorHandler(e))
            .finally(() => setIsLoading(false))
    }

    useEffect(() => {
        if (metadata?.threshold) {
            form.setValue("threshold", metadata?.threshold)
        }
    }, [metadata])

    return (
        <div className="flex flex-col">
            <h3 className="text-lg font-bold">
                {t("emotionTab.title")}
            </h3>
            <p className="text-sm">
                {t("emotionTab.description")}
            </p>
            <div className="w-full bg-gray-200 h-[0.5px] my-4" />
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="w-full space-y-6 mt-2">
                    <FormField
                        control={form.control}
                        name="threshold"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel className="text-black">
                                    {t("emotionTab.thresholdLabel")}{' '}
                                    (%)</FormLabel>
                                <FormControl>
                                    <Input
                                        type="number"
                                        placeholder={t("emotionTab.thresholdPlaceholder")}
                                        {...field}
                                        className="w-full"
                                    />
                                </FormControl>
                                <FormDescription>
                                    {t("emotionTab.thresholdDescription")}
                                </FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="flex items-center justify-start gap-2">
                        <Button type="submit"
                            variant={'primary'}
                            disabled={isLoading}
                        >
                            {t("common.save")}
                        </Button>
                        {isLoading && <Loader2 className="animate-spin" />}
                    </div>
                </form>
            </Form>
        </div>
    )
}