import { useState } from "react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { type SubmitHandler, useForm } from "react-hook-form";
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
import { Badge } from "@/components/shadcn/badge";
import { Button } from "@/components/shadcn/button";
import { colorList } from "@/entities/Config/constants/keyword.constants";
import {
  useCreateKeywordFormSchema,
  type CreateKeywordFormData,
} from "./createOrUpdateSchema";
import {
  checkExistingAlertKeywords,
  useCreateAlertKeyword,
} from "../../services/configKeywordsService";
import { useTranslation } from "react-i18next";
import ReplaceKeywordConfirmModal from "./ReplaceKeywordConfirmModal";
import { cn } from "@/lib/utils";
import { Notification, toast } from "@/components/ui";

type Props = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

function CreateKeywordModal({ isOpen, onOpenChange }: Props) {
  const { t } = useTranslation();

  const [isConfirmModal, setIsConfirmModal] = useState(false);
  const [existingAlertKeywordList, setExistingAlertKeywordList] = useState<
    AlertKeyword[]
  >([]);
  const [pendingKeywordData, setPendingKeywordData] =
    useState<CreateAlertKeyword | null>(null);

  const form = useForm<CreateKeywordFormData>({
    resolver: zodResolver(useCreateKeywordFormSchema()),
    defaultValues: {
      speaker: "agent",
      text: [],
      triggerThreshold: 1,
      highlight: false,
      color: "",
    },
  });

  const [tempKeyword, setTempKeyword] = useState("");
  const watchHighlight = form.watch("highlight");

  const speakerOptions = [
    { label: t("keywordsTab.type.agent"), value: "agent" },
    { label: t("keywordsTab.type.customer"), value: "customer" },
    { label: t("keywordsTab.type.both"), value: "both" },
  ];

  const { mutateAsync: mutateAsyncCreateKeyWord } = useCreateAlertKeyword();

  const handleAddKeyword = (keyword: string, currentList: string[]) => {
    const trimmed = keyword.trim();
    if (!trimmed) return;

    const isDuplicate = currentList.includes(trimmed);
    if (isDuplicate) {
      form.setError("text", {
        type: "manual",
        message: t('keywordsTab.dialog.create.duplicateKeyword'),
      });
    } else {
      form.clearErrors("text");
      form.setValue("text", [...currentList, trimmed]);
      setTempKeyword("");
    }
  };

  const handleResetAllForm = () => {
    form.reset();
    setTempKeyword("");
    setExistingAlertKeywordList([]);
    setIsConfirmModal(false);
    setPendingKeywordData(null);
  };

  const handleBackToForm = () => {
    setIsConfirmModal(false);
    setExistingAlertKeywordList([]);
  };

  const checkExistingKeywords = async (data: CreateAlertKeyword) => {
    const response = await checkExistingAlertKeywords(data);

    return response;
  };

  const handleCreateAlertKeyword = async (data: CreateAlertKeyword) => {
    const response = await mutateAsyncCreateKeyWord({
      ...data,
    });

    if (response) {
      form.reset();
      handleResetAllForm();
      onOpenChange(false);

      toast.push(
        <Notification
          // title={t("keywordsTab.dialog.create.createSuccessTitle")}
          type={"success"}
        >
          {t("keywordsTab.dialog.create.createSuccessDescription")}
        </Notification>
      )
    }
  };

  const handleSubmit: SubmitHandler<CreateKeywordFormData> = async (data) => {
    try {
      const keywordData: CreateAlertKeyword = {
        text: data.text,
        speaker: data.speaker,
        color: data.highlight ? data.color || "" : undefined,
        triggerThreshold: data.triggerThreshold,
      };
      // Check for existing keywords
      const existingKeywords = await checkExistingKeywords(keywordData);
      if (existingKeywords.length > 0) {
        setPendingKeywordData(keywordData);
        setExistingAlertKeywordList(existingKeywords);
        setIsConfirmModal(true);
      } else {
        // No existing keywords, proceed to create
        await handleCreateAlertKeyword(keywordData);
      }
    } catch (error) {
      toast.push(
        <Notification
          // title={t("keywordsTab.dialog.create.createErrorTitle")}
          type={"danger"}
        >
          {t("keywordsTab.dialog.create.createErrorDescription")}
        </Notification>
      )
    }
  };

  const handleClose = (open: boolean) => {
    if (!open) {
      onOpenChange(false);
      handleResetAllForm();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        {!isConfirmModal && existingAlertKeywordList.length <= 0 ? (
          <>
            <DialogHeader>
              <DialogTitle>{t("keywordsTab.dialog.create.title")}</DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form
                onKeyDown={(e) => {
                  // Prevent Enter key from submitting the form when typing in the keyword input
                  if (
                    e.key === "Enter" &&
                    (e.target as HTMLElement).tagName === "INPUT"
                  ) {
                    const input = e.target as HTMLInputElement;
                    if (input.name === "keywordInput") {
                      e.preventDefault();
                    }
                  }
                }}
                onSubmit={form.handleSubmit(handleSubmit)}
                className="space-y-5"
              >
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
                        <div className="space-y-2">
                          <div className="flex gap-2">
                            <Input
                              placeholder={t("keywordsTab.dialog.common.keywordPlaceholder")}
                              value={tempKeyword}
                              onChange={(e) => setTempKeyword(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleAddKeyword(tempKeyword, field.value);
                                }
                              }}
                            />
                            <Button
                              disabled={!tempKeyword}
                              type="button"
                              className="bg-blue-primary"
                              onClick={() =>
                                handleAddKeyword(tempKeyword, field.value)
                              }
                            >
                              {t("keywordsTab.dialog.common.add")}
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2 max-h-[74px] overflow-auto">
                            {field.value.map((kw, idx) => (
                              <Badge
                                key={idx}
                                variant={"outline"}
                                className="flex items-center gap-2 py-1 px-3 h-8 text-[13px] text-dark-text-primary"
                              >
                                {kw}
                                <button
                                  type="button"
                                  onClick={() =>
                                    form.setValue(
                                      "text",
                                      field.value.filter((_, i) => i !== idx)
                                    )
                                  }
                                >
                                  ✕
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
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

                {/* Highlight */}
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
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Color */}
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
                    {t("common.add")}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </>
        ) : (
          <ReplaceKeywordConfirmModal
            existingKeywords={existingAlertKeywordList}
            onBack={handleBackToForm}
            onSubmit={async () => {
              if (pendingKeywordData) {
                await handleCreateAlertKeyword(pendingKeywordData);
              }
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

export default CreateKeywordModal;
