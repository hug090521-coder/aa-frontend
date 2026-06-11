import { useEffect, useState, type FC } from "react";
import { Controller } from "react-hook-form";
import type { z } from "zod";

import { Button } from "@/components/shadcn/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/shadcn/form";
import { Input } from "@/components/shadcn/input";
import { useEditConfigService } from "../../service/configService";
import type { EditAlertFormState } from "../../types";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import { Loader2 } from "lucide-react";
import useTranslation from "@/utils/hooks/useTranslation";
import { Switch } from "@/components/shadcn/switch";
import useConfigLength from "./ConfigKeywords/lib/useConfigLength";

// const valueSchema = z
//   .object({
//     value: z.union([z.coerce.number(), z.undefined()]).optional(),
//     active: z.boolean(),
//   })
//   .refine(
//     (data) => {
//       if (data.active) {
//         return typeof data.value === "number" && data.value >= 1;
//       }
//       return true;
//     },
//     {
//       message: "Input required",
//       path: ["value"],
//     }
//   );

// const schema = z.object({
//   timeLength: valueSchema,
//   maxIdleTime: valueSchema,
//   maxNotiDisplayTime: valueSchema,
// });

type Props = {
  configId: string;
  metadata: any;
};

export const ConfigLength: FC<Props> = ({ configId, metadata }) => {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);

  // const form = useForm<z.infer<typeof schema>>({
  //   resolver: zodResolver(schema),
  //   defaultValues: {
  //     timeLength: { active: false, value: 0 },
  //     maxIdleTime: { active: false, value: 0 },
  //     maxNotiDisplayTime: { active: false, value: 0 },
  //   },
  // });

  const { form, configLengthSchema } = useConfigLength();

  const { mutateAsync, isPending, isSuccess } = useEditConfigService();

  const onSubmit = async (data: z.infer<typeof configLengthSchema>) => {
    setIsLoading(true);
    const editAlert: EditAlertFormState = {
      id: configId,
      metadata: JSON.stringify(data),
    };

    mutateAsync(editAlert)
      .then(() =>
        toast.push(
          <Notification 
          // title={t("common.saveSuccess")} 
          type={"success"}>
            {t("lengthTab.saveSuccess")}
          </Notification>
        )
      )
      .catch((e) => errorHandler(e))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (metadata) {
      form.reset({
        timeLength: metadata.timeLength ?? { active: false, value: 0 },
        maxIdleTime: metadata.maxIdleTime ?? { active: false, value: 0 },
        maxNotiDisplayTime: metadata.maxNotiDisplayTime ?? {
          active: false,
          value: 0,
        },
      });
    }
  }, [metadata, form]);

  return (
    <div className="flex flex-col">
      <h3 className="text-lg font-bold">{t("lengthTab.title")}</h3>
      <p className="text-sm">{t("lengthTab.description")}</p>
      <div className="w-full bg-gray-200 h-[0.5px] my-4" />
      <div className="w-full max-h-[calc(100vh-300px)] overflow-auto pr-2">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="w-full space-y-6 mt-2"
          >
            <FormItem>
              <div className="flex items-center gap-4">
                <FormLabel className="text-black">
                  {t("lengthTab.lengthLabel")} (s)
                </FormLabel>
                <Controller
                  control={form.control}
                  name="timeLength.active"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:!bg-blue-primary"
                    />
                  )}
                />
              </div>
              <FormDescription>
                {t("lengthTab.lengthDescription")}
              </FormDescription>
              <FormField
                control={form.control}
                name="timeLength.value"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={t("lengthTab.inputPlaceholder")}
                        {...field}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormItem>

            <FormItem>
              <div className="flex items-center gap-4">
                <FormLabel className="text-black">
                  {t("lengthTab.idleTimeLabel")} (s)
                </FormLabel>
                <Controller
                  control={form.control}
                  name="maxIdleTime.active"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:!bg-blue-primary"
                    />
                  )}
                />
              </div>
              <FormDescription>
                {t("lengthTab.idleTimeDescription")}
              </FormDescription>
              <FormField
                control={form.control}
                name="maxIdleTime.value"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={t("lengthTab.inputPlaceholder")}
                        {...field}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormItem>

            <FormItem>
              <div className="flex items-center gap-4">
                <FormLabel className="text-black">
                  {t("lengthTab.notiDisplayTimeLabel")} (s)
                </FormLabel>
                <Controller
                  control={form.control}
                  name="maxNotiDisplayTime.active"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:!bg-blue-primary"
                    />
                  )}
                />
              </div>
              <FormDescription>
                {t("lengthTab.notiDisplayTimeDescription")}
              </FormDescription>
              <FormField
                control={form.control}
                name="maxNotiDisplayTime.value"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder={t("lengthTab.inputPlaceholder")}
                        {...field}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormItem>

            <div className="flex items-center justify-start gap-2">
              <Button type="submit" variant={"primary"}>
                {t("common.save")}
              </Button>
              {isLoading && <Loader2 className="animate-spin" />}
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
};
