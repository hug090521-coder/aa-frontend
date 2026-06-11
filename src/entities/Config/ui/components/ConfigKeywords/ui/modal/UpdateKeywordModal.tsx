import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/shadcn/form";
import { Input } from "@/components/shadcn/input";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { Switch } from "@/components/shadcn/switch";
import { Button } from "@/components/shadcn/button";
import { colorList } from "@/entities/Config/constants/keyword.constants";
import {
  useUpdateKeywordFormSchema,
  type UpdateKeywordFormData,
} from "./createOrUpdateSchema";
import { useEffect } from "react";
import { useUpdateAlertKeyword } from "../../services/configKeywordsService";
import { errorHandler } from "@/helpers/errorHandler";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { Notification, toast } from "@/components/ui";

type Props = {
  isOpen: boolean;
  keywordData?: AlertKeyword;
  onClose: () => void;
};

export function UpdateKeywordModal({ isOpen, keywordData, onClose }: Props) {
  const { t } = useTranslation();

  const { mutateAsync: mutateAsyncUpdateKeyword } = useUpdateAlertKeyword();

  const form = useForm<UpdateKeywordFormData>({
    resolver: zodResolver(useUpdateKeywordFormSchema()),
    defaultValues: {
      speaker: keywordData?.speaker,
      text: keywordData?.text,
      triggerThreshold: keywordData?.triggerThreshold,
      highlight: !!keywordData?.color,
      color: keywordData?.color ?? "",
    },
  });

  const watchHighlight = form.watch("highlight");

  const speakerOptions = [
    { label: t("keywordsTab.type.agent"), value: "agent" },
    { label: t("keywordsTab.type.customer"), value: "customer" },
    { label: t("keywordsTab.type.both"), value: "both" },
  ];

  const handleClose = (open: boolean) => {
    if (!open) {
      onClose();
      form.reset();
    }
  };

  const onSubmit = async (data: UpdateKeywordFormData) => {
    try {
      await mutateAsyncUpdateKeyword({
        id: keywordData?.id ?? "",
        ...data,
        color: data.highlight ? data.color || "" : undefined,
      });
      handleClose(false);

      toast.push(
        <Notification
          // title={t("common.updateSuccess")}
          type={"success"}
        >
          {t("keywordsTab.updateSuccess")}
        </Notification>
      )
    } catch (error) {
      errorHandler(error);
    }
  };

  useEffect(() => {
    if (keywordData) {
      form.reset({
        speaker: keywordData.speaker,
        text: keywordData.text,
        triggerThreshold: keywordData.triggerThreshold,
        highlight: !!keywordData.color,
        color: keywordData.color ?? "",
      });
    }
  }, [keywordData, form]);

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>{t("keywordsTab.dialog.update.title")}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
            {/* Speaker */}
            <FormField
              control={form.control}
              name="speaker"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("keywordsTab.dialog.common.selectSpeaker")}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className="flex gap-4"
                    >
                      {speakerOptions.map((opt: any) => (
                        <div key={opt.value} className="flex items-center gap-2">
                          <RadioGroupItem value={opt.value} id={opt.value} />
                          <label htmlFor={opt.value}>{opt.label}</label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Text */}
            <FormField
              control={form.control}
              name="text"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("keywordsTab.dialog.common.keyword")}</FormLabel>
                  <FormControl>
                    <Input readOnly className="bg-gray-50" placeholder={t("keywordsTab.dialog.common.keywordPlaceholder")} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Trigger Threshold */}
            <FormField
              control={form.control}
              name="triggerThreshold"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("keywordsTab.dialog.common.numberOfKeyword")}</FormLabel>
                  <Select
                    onValueChange={(val) => field.onChange(Number(val))}
                    defaultValue={String(field.value)}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Chọn số lần" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6].map((val) => (
                        <SelectItem key={val} value={String(val)}>
                          {val}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Highlight toggle */}
            <FormField
              control={form.control}
              name="highlight"
              render={({ field }) => (
                <FormItem>
                  <div className="flex justify-between items-center">
                    <FormLabel>{t("keywordsTab.dialog.common.highlight")}</FormLabel>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        className="data-[state=checked]:!bg-blue-primary"
                          onCheckedChange={(val) => {
                            field.onChange(val);
                            if (!val) {
                              form.setValue("color", ""); // clear color khi tắt
                            }
                          }}
                      />
                    </FormControl>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Color picker */}
            <FormField
              control={form.control}
              name="color"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("keywordsTab.dialog.common.selectColor")}</FormLabel>
                  <FormControl>
                    <div className="flex gap-3">
                      {colorList.map((color) => (
                        <button
                          key={color.code}
                          type="button"
                          onClick={() => field.onChange(color.code)}
                          className={cn(
                            "w-6 h-6 rounded-full border-2",
                            field.value === color.code
                              ? "border-blue-primary"
                              : "border-gray-300",
                            watchHighlight ? "" : "opacity-50"
                          )}
                        >
                          <div
                            className="w-full h-full rounded-full"
                            style={{ backgroundColor: color.code }}
                          />
                        </button>
                      ))}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">{t("common.cancel")}</Button>
              </DialogClose>
              <Button className="bg-blue-primary" type="submit">
                {t("common.save")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
