import useTranslation from "@/utils/hooks/useTranslation";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const useConfigLength = () => {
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

  const configLengthSchema = z.object({
    timeLength: valueSchema,
    maxIdleTime: valueSchema,
    maxNotiDisplayTime: valueSchema,
  });

  type ConfigLengthSchema = z.infer<typeof configLengthSchema>;

  const form = useForm<ConfigLengthSchema>({
    resolver: zodResolver(configLengthSchema),
    defaultValues: {
      timeLength: { active: false, value: 1 },
      maxIdleTime: { active: false, value: 1 },
      maxNotiDisplayTime: { active: false, value: 0 },
    },
  });

  return { form, configLengthSchema };
};

export default useConfigLength;
