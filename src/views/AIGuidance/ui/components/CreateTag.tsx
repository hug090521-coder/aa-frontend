import { useState } from "react";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/radio-group";
import { Button } from "@/components/shadcn/button";
import { Check, Info, TriangleAlert, X } from "lucide-react";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import Notice from "@/assets/svg/Notice";
import { Input } from "@/components/shadcn/input";
import { Card, CardContent } from "@/components/shadcn/card";
import { Textarea } from "@/components/shadcn/textarea";
import { Badge } from "@/components/shadcn/badge";
import { cn } from "@/lib/utils";
import { Controller } from "react-hook-form";
import type {
  Control,
  UseFormClearErrors,
  UseFormGetValues,
  UseFormSetError,
  UseFormSetValue,
  UseFormWatch,
} from "react-hook-form";
import useTranslation from "@/utils/hooks/useTranslation";
import { CloseCreateTagModal } from "./CloseCreateTagModal";
import { AI_GUIDANCE_TYPE } from "@/constants/ai-guidance";

interface CreateTagProps {
  watch: UseFormWatch<AiGuidanceForm>;
  setValue: UseFormSetValue<AiGuidanceForm>;
  getValues: UseFormGetValues<AiGuidanceForm>;
  control: Control<AiGuidanceForm>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  onClose: () => void;
  guidanceTags: GuidanceTag[];
  setError: UseFormSetError<AiGuidanceForm>;
  clearErrors: UseFormClearErrors<AiGuidanceForm>;
}

const CreateTag = ({
  clearErrors,
  setError,
  watch,
  setValue,
  getValues,
  control,
  onSubmit,
  onClose,
  guidanceTags,
}: CreateTagProps) => {
  const { t } = useTranslation();

  const [inputValue, setInputValue] = useState("");
  const [isOpenModal, setIsOpenModal] = useState(false);
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && inputValue.trim() !== "") {
      e.preventDefault();
      const roleText =
        watch("role") === "customer"
          ? `${t("common.customer")}`
          : `${t("keywordsTab.type.agent")}`;
      const newKeyword = inputValue.trim();

      const keywordsByRole = guidanceTags.flatMap((item) => {
        if (watch("role") === item.role && item.id !== getValues("id"))
          return item.keywords;
        return [];
      });

      if (
        getValues("keywords").includes(inputValue) ||
        keywordsByRole.includes(newKeyword)
      )
        return setError("keywords", {
          message: t(
            "aiGuidance.settingAiGuidance.errorMessage.tag.keyword.existing",
            {
              roleText,
              newKeyword,
            }
          ),
        });

      setValue("keywords", [...getValues("keywords"), newKeyword]);
      clearErrors("keywords");
      setInputValue("");
    }
  };
  const handleRemoveKeyword = (keyword: string) => {
    setValue(
      "keywords",
      watch("keywords").filter((key) => key !== keyword)
    );
  };
  return (
    <form onSubmit={onSubmit} className="border-x border-x-[#E4E4E7] h-full">
      <div className="flex justify-between items-center px-4 py-2 border-b border-b-[#E4E4E7]">
        <p className="font-bold text-base">
          {getValues("type")
            ? t("aiGuidance.settingAiGuidance.createTag.editTitle")
            : t("aiGuidance.settingAiGuidance.createTag.title")}
        </p>
        <div className="flex gap-2">
          <CloseCreateTagModal
            isOpen={isOpenModal}
            onOpenChange={setIsOpenModal}
            handleClose={onClose}
          />
          <Button className="w-8 h-8" variant="primary" type="submit">
            <Check size={16} />
          </Button>
        </div>
      </div>
      <div className="p-4 flex flex-col gap-2">
        <div>
          <Label
            className="font-medium text-[#71717A] text-[13px]"
            htmlFor="type-tag"
          >
            {t("aiGuidance.settingAiGuidance.createTag.type.label")}
          </Label>
          <Controller
            control={control}
            name="type"
            render={({ field: { onChange, ...field }, fieldState }) => (
              <>
                <Select {...field} onValueChange={(value) => onChange(value)}>
                  <SelectTrigger
                    id="type-tag"
                    className={`${fieldState.error ? "border-red-600" : ""}`}
                  >
                    <SelectValue
                      placeholder={t(
                        "aiGuidance.settingAiGuidance.createTag.type.placeholder"
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={AI_GUIDANCE_TYPE.NOTICE}>
                      <div className="flex items-center gap-2 font-medium">
                        <Notice />{" "}
                        {t(
                          "aiGuidance.settingAiGuidance.createTag.signal.type.notice"
                        )}
                      </div>
                    </SelectItem>
                    <SelectItem value={AI_GUIDANCE_TYPE.VIOLATION}>
                      <div className="flex items-center gap-2 font-medium">
                        <TriangleAlert color="red" size={16} />
                        {t(
                          "aiGuidance.settingAiGuidance.createTag.signal.type.violation"
                        )}
                      </div>
                    </SelectItem>
                    <SelectItem value={AI_GUIDANCE_TYPE.GOOD_SIGNAL}>
                      <div className="flex items-center gap-2 font-medium">
                        <Info color="#27AE60" size={16} />
                        {t(
                          "aiGuidance.settingAiGuidance.createTag.signal.type.positiveSignal"
                        )}
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
                {fieldState.error && (
                  <p className="mt-2 text-xs text-error">
                    {fieldState.error?.message}
                  </p>
                )}
              </>
            )}
          />
        </div>
        <div>
          <Label
            className="font-medium text-[#71717A] text-[13px]"
            htmlFor="name"
          >
            {t("aiGuidance.settingAiGuidance.createTag.name.label")}
          </Label>
          <Controller
            control={control}
            name="name"
            render={({ field, fieldState }) => (
              <>
                <Input
                  className={`${fieldState.error ? "border-red-600" : ""}`}
                  {...field}
                  id="name"
                  type="text"
                  placeholder={t(
                    "aiGuidance.settingAiGuidance.createTag.name.placeholder"
                  )}
                />
                {fieldState.error && (
                  <p className="mt-2 text-xs text-error">
                    {fieldState.error?.message}
                  </p>
                )}
              </>
            )}
          />
        </div>
        <Card className="p-0 ">
          <CardContent className="p-4 flex flex-col gap-3">
            <div>
              <Label htmlFor="signal" className="text-[#71717A] text-[13px]">
                {t("aiGuidance.settingAiGuidance.createTag.signal.label")}
              </Label>
              <Controller
                control={control}
                name="signal"
                render={({ field: { onChange, ...field }, fieldState }) => (
                  <>
                    <Select
                      {...field}
                      onValueChange={(value) => {
                        if (value === "emotion") {
                          setValue("keywords", []);
                        } else {
                          setValue("emotion", null);
                          setValue("condition", null);
                          setValue("sentimentScore", null);
                          setValue("emotionScore", null);
                        }
                        onChange(value);
                      }}
                    >
                      <SelectTrigger
                        id="signal"
                        className={`${fieldState.error ? "border-red-600" : ""}`}
                      >
                        <SelectValue
                          placeholder={t(
                            "aiGuidance.settingAiGuidance.createTag.signal.placeholder"
                          )}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="keyword">
                          {t(
                            "aiGuidance.settingAiGuidance.createTag.signal.keyword"
                          )}
                        </SelectItem>
                        <SelectItem value="emotion">
                          {t(
                            "aiGuidance.settingAiGuidance.createTag.signal.emotion"
                          )}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {fieldState.error && (
                      <p className="mt-2 text-xs text-error">
                        {fieldState.error?.message}
                      </p>
                    )}
                  </>
                )}
              />
            </div>
            <Controller
              control={control}
              name="role"
              render={({
                field: { value, onChange, ...field },
                fieldState,
              }) => (
                <>
                  <RadioGroup
                    {...field}
                    value={value ?? ""}
                    onValueChange={(value) =>
                      onChange(value === "" ? null : value)
                    }
                    className="flex py-2"
                  >
                    <div className="flex items-center gap-2">
                      <RadioGroupItem
                        value="customer"
                        id="customer"
                        className="text-blue-primary"
                      />
                      <Label className="text-[13px]" htmlFor="customer">
                        {t(
                          "aiGuidance.settingAiGuidance.createTag.role.customer"
                        )}
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <RadioGroupItem value="agent" id="agent" />
                      <Label className="text-[13px]" htmlFor="agent">
                        {t("aiGuidance.settingAiGuidance.createTag.role.agent")}
                      </Label>
                    </div>
                  </RadioGroup>
                  {fieldState.error && (
                    <p className="mt-2 text-xs text-error">
                      {fieldState.error?.message}
                    </p>
                  )}
                </>
              )}
            />
            <div>
              {watch("signal") === "keyword" && (
                <div>
                  <Label className="font-medium text-[13px]">
                    {t("aiGuidance.settingAiGuidance.createTag.keyword.label", {
                      role: watch("role")
                        ? t(
                            `aiGuidance.settingAiGuidance.createTag.role.${watch("role")}`
                          )
                        : `(${t("aiGuidance.settingAiGuidance.createTag.role.agent")}/${t("aiGuidance.settingAiGuidance.createTag.role.customer")})`,
                    })}
                  </Label>
                  <p className="text-[#71717A]">
                    {t(
                      "aiGuidance.settingAiGuidance.createTag.keyword.description",
                      {
                        role: watch("role")
                          ? t(
                              `aiGuidance.settingAiGuidance.createTag.role.${watch("role")}`
                            )
                          : `(${t("aiGuidance.settingAiGuidance.createTag.role.agent")}/${t("aiGuidance.settingAiGuidance.createTag.role.customer")})`,
                      }
                    )}
                  </p>
                  <Controller
                    control={control}
                    name="keywords"
                    render={({ fieldState }) => (
                      <>
                        <Input
                          placeholder={t(
                            "aiGuidance.settingAiGuidance.createTag.keyword.placeholder"
                          )}
                          className={`text-sm ${fieldState.error ? "border-red-600" : ""}`}
                          value={inputValue}
                          onChange={(e) => setInputValue(e.target.value)}
                          onKeyDown={handleKeyDown}
                        />
                        {fieldState.error && (
                          <p className="mt-2 text-xs text-error">
                            {fieldState.error?.message}
                          </p>
                        )}
                      </>
                    )}
                  />

                  <div className="max-h-[74px] overflow-auto flex flex-wrap gap-2 mt-3">
                    {getValues("keywords").map((keyword, index) => (
                      <Badge
                        key={index}
                        variant={"outline"}
                        className="text-[13px] py-2 px-3 font-medium flex gap-1 items-center"
                      >
                        {keyword}
                        <div
                          onClick={() => handleRemoveKeyword(keyword)}
                          className="cursor-pointer"
                        >
                          <X size={16} />
                        </div>
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {watch("signal") === "emotion" && (
                <div>
                  <div>
                    <Label className="text-[13px] text-[#71717A] font-medium">
                      {t(
                        "aiGuidance.settingAiGuidance.createTag.emotion.label"
                      )}
                    </Label>
                    <Controller
                      control={control}
                      name="emotion"
                      render={({
                        field: { onChange, value, ...field },
                        fieldState,
                      }) => (
                        <>
                          <RadioGroup
                            className="flex py-2"
                            {...field}
                            value={value || ""}
                            onValueChange={(value) => {
                              // Xử lý emotionScore chỉ cho "negative"
                              if (value === "negative") {
                                if (getValues("emotionScore") === null) {
                                  setValue("emotionScore", 0.9);
                                  setValue("condition", 'and');
                                }
                              }
                              // Xử lý sentimentScore cho cả "negative" và "positive"
                              if (
                                value === "negative" ||
                                value === "positive"
                              ) {
                                if (getValues("sentimentScore") === null) {
                                  setValue("sentimentScore", 0.9);
                                }
                              }
                              onChange(value === "" ? null : value);
                            }}
                          >
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value="positive"
                                id="positive"
                                className="text-blue-primary"
                              />
                              <Label className="text-[13px]" htmlFor="positive">
                                {t(
                                  "aiGuidance.settingAiGuidance.createTag.emotion.positive"
                                )}
                              </Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem value="negative" id="negative" />
                              <Label className="text-[13px]" htmlFor="negative">
                                {t(
                                  "aiGuidance.settingAiGuidance.createTag.emotion.negative"
                                )}
                              </Label>
                            </div>
                          </RadioGroup>
                          {fieldState.error && (
                            <p className="mt-2 text-xs text-error">
                              {fieldState.error?.message}
                            </p>
                          )}
                        </>
                      )}
                    />
                  </div>
                  {!!watch("emotion") && (
                    <div className="grid grid-cols-5 gap-2 items-center">
                      {watch("emotion") === "negative" && (
                        <div className="col-span-1 border-r border-r-[#E4E4E7]">
                          <Label className="text-[13px] text-[#71717A] font-medium">
                            {t(
                              "aiGuidance.settingAiGuidance.createTag.emotion.condition"
                            )}
                          </Label>
                          <Controller
                            control={control}
                            name="condition"
                            render={({
                              field: { onChange, value, ...field },
                              fieldState,
                            }) => (
                              <>
                                <RadioGroup
                                  {...field}
                                  value={value || ""}
                                  onValueChange={(value) =>
                                    onChange(value === "" ? null : value)
                                  }
                                >
                                  <div className="flex items-center gap-2">
                                    <RadioGroupItem
                                      value="and"
                                      id="and"
                                      className="text-blue-primary"
                                    />
                                    <Label
                                      className="text-[13px]"
                                      htmlFor="and"
                                    >
                                      AND
                                    </Label>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <RadioGroupItem value="or" id="or" />
                                    <Label className="text-[13px]" htmlFor="or">
                                      OR
                                    </Label>
                                  </div>
                                </RadioGroup>
                                {fieldState.error && (
                                  <p className="mt-2 text-xs text-error">
                                    {fieldState.error?.message}
                                  </p>
                                )}
                              </>
                            )}
                          />
                        </div>
                      )}
                      {watch("emotion") === "negative" && (
                        <div className="col-span-2">
                          <Label className="text-[13px] text-[#71717A] font-medium">
                            {t(
                              "aiGuidance.settingAiGuidance.createTag.emotion.emotionScore"
                            )}
                          </Label>
                          <Controller
                            control={control}
                            name="emotionScore"
                            render={({
                              field: { value, onChange, ...field },
                              fieldState,
                            }) => (
                              <>
                                <Input
                                  className={`${fieldState.error ? "border-red-600" : ""}`}
                                  type="number"
                                  {...field}
                                  value={value ?? ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    onChange(val === "" ? null : +val);
                                  }}
                                  step={0.1}
                                />
                                {fieldState.error && (
                                  <p className="mt-2 text-xs text-error">
                                    {fieldState.error?.message}
                                  </p>
                                )}
                              </>
                            )}
                          />
                        </div>
                      )}
                      <div
                        className={cn(
                          "col-span-2",
                          watch("emotion") === "positive" && "col-span-full"
                        )}
                      >
                        <Label className="text-[13px] text-[#71717A] font-medium">
                          {t(
                            "aiGuidance.settingAiGuidance.createTag.emotion.sentimentScore"
                          )}
                        </Label>
                        <Controller
                          control={control}
                          name="sentimentScore"
                          render={({
                            field: { value, onChange, ...field },
                            fieldState,
                          }) => (
                            <>
                              <Input
                                className={`${fieldState.error ? "border-red-600" : ""}`}
                                type="number"
                                {...field}
                                value={value ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  onChange(val === "" ? null : +val);
                                }}
                                step={0.1}
                              />
                              {fieldState.error && (
                                <p className="mt-2 text-xs text-error">
                                  {fieldState.error?.message}
                                </p>
                              )}
                            </>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        <div>
          <Label className="text-[#71717A] text-[13px]" htmlFor="description">
            {t("aiGuidance.settingAiGuidance.createTag.description.label")}
          </Label>
          <Controller
            control={control}
            name="description"
            render={({ field, fieldState }) => (
              <>
                <Textarea
                  placeholder={t(
                    "aiGuidance.settingAiGuidance.createTag.description.placeholder"
                  )}
                  rows={5}
                  className={`${fieldState.error ? "border-red-600" : ""}`}
                  {...field}
                />
                {fieldState.error && (
                  <p className="mt-2 text-xs text-error">
                    {fieldState.error?.message}
                  </p>
                )}
              </>
            )}
          />
        </div>
      </div>
    </form>
  );
};

export default CreateTag;
