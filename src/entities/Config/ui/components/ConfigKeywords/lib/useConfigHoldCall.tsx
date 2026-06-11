import useTranslation from "@/utils/hooks/useTranslation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const useConfigHoldCall = (metadata: any) => {
  const { t } = useTranslation();

  const valueSchema = useMemo(
    () =>
      z
        .object({
          value: z.union([z.coerce.number(), z.undefined()]).optional(),
          active: z.boolean(),
        })
        .refine(
          (data) => {
            if (data.active) {
              return typeof data.value === "number" && data.value >= 1;
            }
            return true;
          },
          {
            message: t("lengthTab.errorMessage"),
            path: ["value"],
          }
        ),
    [t]
  );

  const configHoldCallSchema = z.object({
    maxHoldCount: valueSchema,
    maxHoldDuration: valueSchema,
    maxTotalHoldDuration: valueSchema,
  });

  type ConfigHoldCallSchema = z.infer<typeof configHoldCallSchema>;

  const form = useForm<ConfigHoldCallSchema>({
    resolver: zodResolver(configHoldCallSchema),
    defaultValues: {
      maxHoldCount: metadata?.maxHoldCount,
      maxHoldDuration: metadata?.maxHoldDuration,
      maxTotalHoldDuration: metadata?.maxTotalHoldDuration,
    },
  });
  return { form, configHoldCallSchema };
};

export default useConfigHoldCall;
