import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { z } from "zod";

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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { EditAlertFormState } from "../../types";
import { useEditConfigService } from "../../service/configService";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";
import { Input } from "@/components/shadcn/input";
import { Loader2 } from "lucide-react";

type Props = {
  configId: string;
  metadata: any;
};

const schema = z.object({
  quantity: z.coerce.number().min(1, {
    message: "Input required",
  }),
});

function ConfigConcurrentAccess({ configId, metadata }: Props) {
  const { t } = useTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync } = useEditConfigService();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      quantity: metadata?.quantity ?? 20,
    },
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setIsLoading(true);
    const editAlert: EditAlertFormState = {
      id: configId,
      metadata: JSON.stringify(data),
    };
    mutateAsync(editAlert)
      .then(() =>
        toast.push(
          <Notification 
          // title={t("success")} 
          type={"success"}>
            {t("concurrentAccessTab.saveSuccess")}
          </Notification>
        )
      )
      .catch((e) => errorHandler(e))
      .finally(() => setIsLoading(false));
  };

  return (
    <div>
      <h3 className="text-lg font-bold">{t("concurrentAccessTab.title")}</h3>
      <p className="text-sm">{t("concurrentAccessTab.description")}</p>
      <div className="w-full bg-gray-300 h-[0.5px] mt-4" />
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-6 mt-2"
        >
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-black">
                  {t("concurrentAccessTab.concurrentLabel")}
                </FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    min={0}
                    placeholder={t("concurrentAccessTab.concurrentPlaceholder")}
                    {...field}
                    className="w-full"
                  />
                </FormControl>
                <FormDescription>
                  {t("concurrentAccessTab.concurrentDescription")}
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex items-center justify-start gap-2">
            <Button type="submit" variant={"primary"}>
              {t("common.save")}
            </Button>
            {isLoading && <Loader2 className="animate-spin" />}
          </div>
        </form>
      </Form>
    </div>
  );
}

export default ConfigConcurrentAccess;
