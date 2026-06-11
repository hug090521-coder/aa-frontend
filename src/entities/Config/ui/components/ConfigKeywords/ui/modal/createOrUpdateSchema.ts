import { useTranslation } from "react-i18next";
import { z } from "zod";

export const useCreateKeywordFormSchema = () => {
  const { t } = useTranslation();

  return z
    .object({
      speaker: z.enum(["agent", "customer", "both"]),
      text: z.array(z.string().min(1)).min(1, t("keywordsTab.dialog.common.textErrorMessage")),
      triggerThreshold: z.number().min(1, t("keywordsTab.dialog.common.thresholdErrorMessage")),
      highlight: z.boolean(),
      color: z.string().optional(),
    })
    .refine((data) => !data.highlight || !!data.color, {
      message: t("keywordsTab.dialog.common.colorErrorMessage"),
      path: ["color"],
    });
};

export type CreateKeywordFormData = z.infer<
  ReturnType<typeof useCreateKeywordFormSchema>
>;

export const useUpdateKeywordFormSchema = () => {
  const { t } = useTranslation();

  return z
    .object({
      speaker: z.enum(["agent", "customer", "both"]),
      text: z.string().min(1, t("keywordsTab.dialog.common.textErrorMessage")),
      triggerThreshold: z.number().min(1, t("keywordsTab.dialog.common.thresholdErrorMessage")),
      highlight: z.boolean(),
      color: z.string().optional(),
    })
    .refine((data) => !data.highlight || !!data.color, {
      message: t("keywordsTab.dialog.common.colorErrorMessage"),
      path: ["color"],
    });
};

export type UpdateKeywordFormData = z.infer<
  ReturnType<typeof useUpdateKeywordFormSchema>
>;
