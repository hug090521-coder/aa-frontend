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
import { Notification, toast } from "@/components/ui";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useEditConfigService } from "../../service/configService";
import { Controller } from "react-hook-form";
import type { z } from "zod";
import { errorHandler } from "@/helpers/errorHandler";
import { type EditAlertFormState } from "../../types";
import { Input } from "@/components/shadcn/input";
import { Switch } from "@/components/shadcn/switch";
import useConfigHoldCall from "./ConfigKeywords/lib/useConfigHoldCall";

type ConfigKey = "maxHoldCount" | "maxHoldDuration" | "maxTotalHoldDuration";

type Props = {
  configId: string;
  metadata: any;
};

function ConfigHoldcall({ configId, metadata }: Props) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync } = useEditConfigService();
  const { form, configHoldCallSchema } = useConfigHoldCall(metadata);

  const onSubmit = async (data: z.infer<typeof configHoldCallSchema>) => {
    (
      ["maxHoldCount", "maxHoldDuration", "maxTotalHoldDuration"] as ConfigKey[]
    ).forEach((key) => {
      if (!data[key].active && !data[key].value)
        form.setValue(key, { active: false, value: 0 });
    });
    // console.log(first)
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
            {t("holdCallTab.saveSuccess")}
          </Notification>
        )
      )
      .catch((e) => errorHandler(e))
      .finally(() => setIsLoading(false));
  };

  return (
    <div className="flex flex-col">
      <h3 className="text-lg font-bold">{t("holdCallTab.title")}</h3>
      <p className="text-sm">{t("holdCallTab.description")}</p>
      <div className="w-full bg-gray-300 h-[0.5px] mt-4" />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 mt-2">
          {/* Field: maxHoldCount */}
          <FormItem>
            <div className="flex items-center gap-4">
              <FormLabel className="text-black">
                {t("holdCallTab.maxHoldCountLabel")}
              </FormLabel>
              <Controller
                control={form.control}
                name="maxHoldCount.active"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-[state=checked]:!bg-blue-primary"
                  />
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="maxHoldCount.value"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={t("holdCallTab.maxHoldCountPlaceholder")}
                      {...field}
                      className="w-full"
                    />
                  </FormControl>
                  {/* <FormDescription>
                    {t("holdCallTab.maxHoldCountDescription")}
                  </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />
          </FormItem>

          {/* Field: maxHoldDuration */}
          <FormItem>
            <div className="flex items-center gap-4">
              <FormLabel className="text-black">
                {t("holdCallTab.maxHoldDurationLabel")}
              </FormLabel>
              <Controller
                control={form.control}
                name="maxHoldDuration.active"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-[state=checked]:!bg-blue-primary"
                  />
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="maxHoldDuration.value"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={t("holdCallTab.maxHoldDurationPlaceholder")}
                      {...field}
                      className="w-full"
                    />
                  </FormControl>
                  {/* <FormDescription>
                    {t("holdCallTab.maxHoldDurationDescription")}
                  </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />
          </FormItem>

          {/* Field: maxTotalHoldDuration */}
          <FormItem>
            <div className="flex items-center gap-4">
              <FormLabel className="text-black">
                {t("holdCallTab.maxTotalHoldDurationLabel")}
              </FormLabel>
              <Controller
                control={form.control}
                name="maxTotalHoldDuration.active"
                render={({ field }) => (
                  <Switch
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="data-[state=checked]:!bg-blue-primary"
                  />
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="maxTotalHoldDuration.value"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder={t(
                        "holdCallTab.maxTotalHoldDurationPlaceholder"
                      )}
                      {...field}
                      className="w-full"
                    />
                  </FormControl>
                  {/* <FormDescription>
                    {t("holdCallTab.maxTotalHoldDurationDescription")}
                  </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />
          </FormItem>

          <div className="flex items-center justify-start gap-4">
            <Button type="submit" variant="primary">
              {t("common.save")}
            </Button>
            {isLoading && <Loader2 className="animate-spin" />}
          </div>
        </form>
      </Form>
    </div>
  );
}

export default ConfigHoldcall;
