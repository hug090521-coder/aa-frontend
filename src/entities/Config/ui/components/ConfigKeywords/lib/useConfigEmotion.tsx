import useTranslation from "@/utils/hooks/useTranslation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const useConfigEmotion = (metadata: any) => {
  const { t } = useTranslation();

  const configEmotionSchema = useMemo(
    () =>
      z.object({
        threshold: z.coerce
          .number()
          .gt(0, { message: t("emotionTab.errorMessage.min") })
          .lte(100, { message: t("emotionTab.errorMessage.max") }),
      }),
    [t]
  );

  type ConfigEmotionSchema = z.infer<typeof configEmotionSchema>;

  const form = useForm<ConfigEmotionSchema>({
    resolver: zodResolver(configEmotionSchema),
    defaultValues: {
      threshold: metadata?.threshold ?? -1,
    },
  });
  return { form, configEmotionSchema };
};

export default useConfigEmotion;
