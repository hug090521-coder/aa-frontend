import EmptyBox from "@/assets/svg/EmptyBox";
import { Button } from "@/components/shadcn/button";
import {
  Card,
  CardAction,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import { ArrowLeft, Plus } from "lucide-react";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import CreateTag from "./CreateTag";
import { Notification, toast } from "@/components/ui";
import _ from "lodash";
import TagItem from "./TagItem";
import { v4 as uuidV4 } from "uuid";
import { type SubmitHandler } from "react-hook-form";
import { useUserGroupByUser } from "@/entities/SeatingManagement/service/seatService";
import {
  useCreateAiGuidance,
  useUpdateAiGuidanceById,
} from "../../service/aiGuidance";
import { useQueryClient } from "@tanstack/react-query";
import useTranslation from "@/utils/hooks/useTranslation";
import type { DataTableRowAction } from "@/@types/data-table";
import { USER_GROUP_STATUS } from "@/entities/UserGroup/types/user-group";
import { AlarmUpdateModal } from "./AlarmUpdateModal";
import useAIGuidanceSetting from "../../lib/useAIGuidanceSetting";

const SettingAIGuidance = ({
  onBack,
  aiGuidanceSelected,
  setIsCreateAIGuidance,
  setRowAction,
}: {
  onBack: () => void;
  aiGuidanceSelected: AiGuidanceTable | undefined;
  setIsCreateAIGuidance: Dispatch<SetStateAction<boolean>>;
  setRowAction: Dispatch<
    SetStateAction<DataTableRowAction<AiGuidanceTable> | null>
  >;
}) => {
  const { t } = useTranslation();
  const [errorAiGuidance, setErrorAiGuidance] = useState<{
    name: undefined | string;
    group: undefined | string;
  }>({
    name: undefined,
    group: undefined,
  });
  const queryClient = useQueryClient();
  const [isAlarmUpdate, setIsAlarmUpdate] = useState(false);
  const [aiGuidance, setAIGuidance] = useState<
    Pick<AiGuidance, "id" | "name" | "groupId" | "guidanceTags">
  >({
    id: "",
    name: "",
    groupId: "",
    guidanceTags: [],
  });
  const { data: groupManagementListData = [], isLoading } = useUserGroupByUser(
    USER_GROUP_STATUS.ACTIVE
  );
  const { mutate, isSuccess } = useCreateAiGuidance({
    onSuccess: () => {
      toast.push(
        <Notification 
        // title={t("common.addSuccess")} 
        type={"success"}>
          {t("aiGuidance.notification.createSuccess")}
        </Notification>
      );
      queryClient.invalidateQueries({ queryKey: ["aiGuidancesByPage"] });
      queryClient.invalidateQueries({ queryKey: ["allAiGuidancesActive"] });
      setIsCreateAIGuidance(false);
    },
    onError: (error: any) => {
      const dataErrors = error?.response.errors[0].data;
      toast.push(
        <Notification
          title={t("aiGuidance.settingAiGuidance.errorMessage.error")}
          type={"danger"}
        >
          {t(`errors.${error?.response.errors[0].code}`, {
            name: dataErrors?.name,
            groupName: dataErrors?.groupName,
          })}
        </Notification>
      );
    },
  });
  const { mutate: mutateUpdate } = useUpdateAiGuidanceById({
    onSuccess: () => {
      toast.push(
        <Notification 
        // title={t("common.updateSuccess")} 
        type={"success"}>
          {t("aiGuidance.notification.updateSuccess")}
        </Notification>
      );
      queryClient.invalidateQueries({ queryKey: ["aiGuidancesByPage"] });
      queryClient.invalidateQueries({ queryKey: ["allAiGuidancesActive"] });
      setRowAction(null);
    },
    onError: (error: any) => {
      const dataErrors = error?.response.errors[0].data;
      toast.push(
        <Notification
          title={t("aiGuidance.settingAiGuidance.errorMessage.error")}
          type={"danger"}
        >
          {t(`errors.${error?.response.errors[0].code}`, {
            name: dataErrors?.name,
            groupName: dataErrors?.groupName,
          })}
        </Notification>
      );
    },
  });

  const { aiGuidanceMethods, defaultValues } = useAIGuidanceSetting();
  const {
    reset,
    setValue,
    control,
    getValues,
    watch,
    handleSubmit,
    setError,
    clearErrors,
  } = aiGuidanceMethods;
  const [isCreateTag, setIsCreateTag] = useState(false);
  const [isEditTag, setIsEditTag] = useState(false);

  useEffect(() => {
    if (aiGuidanceSelected) {
      setAIGuidance({
        id: aiGuidanceSelected.id,
        name: aiGuidanceSelected.name,
        groupId: aiGuidanceSelected.groupId || "",
        guidanceTags: aiGuidanceSelected.tags,
      });
    }
  }, [aiGuidanceSelected]);

  const handleCreateAIGuidance = () => {
    if (!aiGuidance.name) {
      return setErrorAiGuidance((prev) => ({
        ...prev,
        name: t("aiGuidance.settingAiGuidance.errorMessage.name.required"),
      }));
    } else {
      setErrorAiGuidance((prev) => ({
        ...prev,
        name: undefined,
      }));
    }
    if (!aiGuidance.groupId) {
      return setErrorAiGuidance((prev) => ({
        ...prev,
        group: t("aiGuidance.settingAiGuidance.errorMessage.group.required"),
      }));
    } else {
      setErrorAiGuidance((prev) => ({
        ...prev,
        group: undefined,
      }));
    }
    if (aiGuidanceSelected) {
      if (aiGuidanceSelected.active) {
        return setIsAlarmUpdate(true);
      }
      mutateUpdate(aiGuidance);
    } else mutate(aiGuidance);
  };

  const handleEditTag = (tag: GuidanceTag) => {
    reset({
      id: tag.id,
      type: tag.type ?? undefined,
      name: tag.name,
      signal: tag.signal ?? undefined,
      keywords: tag.keywords,
      role: tag.role ?? undefined,
      description: tag.description,
      condition: tag.condition ?? null,
      emotion: tag.emotion ?? null,
      sentimentScore: tag.sentimentScore ?? null,
      emotionScore: tag.emotionScore ?? null,
    });
    setIsEditTag(true);
  };

  const onSubmit: SubmitHandler<AiGuidanceForm> = (data, e) => {
    e?.preventDefault();
    const roleText =
      data.role === "customer"
        ? t("common.customer")
        : t("keywordsTab.type.agent");
    const emotionText =
      data.emotion === "positive"
        ? `${t("aiGuidance.settingAiGuidance.createTag.emotion.positive")}`
        : `${t("aiGuidance.settingAiGuidance.createTag.emotion.negative")}`;
    const tagExists = aiGuidance.guidanceTags.some(
      (tag) =>
        !!tag.emotion &&
        tag.emotion === data.emotion &&
        tag.role === data.role &&
        tag.id !== data.id
    );
    // check max 2 tag emotion per role
    if (tagExists) {
      return setError("emotion", {
        message: t(
          "aiGuidance.settingAiGuidance.errorMessage.tag.emotion.existing",
          {
            emotionText,
            roleText,
          }
        ),
      });
    }

    const keywordsByRole = aiGuidance.guidanceTags.flatMap((item) => {
      if (watch("role") === item.role && item.id !== data.id)
        return item.keywords;
      return [];
    });
    const newKeyword = keywordsByRole
      .filter((keyword) => data.keywords.includes(keyword))
      .map((keyword) => `"${keyword}"`)
      .join(", ");

    // check if keywords already exist in the same role
    if (newKeyword)
      return setError("keywords", {
        message: t(
          "aiGuidance.settingAiGuidance.errorMessage.tag.keyword.existing",
          {
            newKeyword,
            roleText,
          }
        ),
      });

    if (isCreateTag) {
      setAIGuidance((prev) => ({
        ...prev,
        guidanceTags: [...prev.guidanceTags, { ...data, id: uuidV4() }],
      }));
      setIsCreateTag(false);
      toast.push(
        <Notification 
        // title={t("common.addSuccess")} 
        type={"success"}>
          {t("aiGuidance.notification.createTagSuccess")}
        </Notification>
      );
    }
    if (isEditTag) {
      const updateTags = aiGuidance.guidanceTags.map((tagItem) => {
        if (tagItem.id === data.id) {
          return { ...data, id: tagItem.id };
        }
        return tagItem;
      });
      setAIGuidance((prev) => ({ ...prev, guidanceTags: updateTags }));
      setIsEditTag(false);
    }

    clearErrors();
    reset(defaultValues);
  };

  const handleRemoveTag = (tagId: string) => {
    const updateTags = aiGuidance.guidanceTags.filter(
      (tag) => tag.id !== tagId
    );
    setAIGuidance((prev) => ({ ...prev, guidanceTags: updateTags }));
  };
  return (
    <div className="text-black flex flex-col text-[13px]">
      <div className="flex gap-4 items-center border-b border-[#E4E4E7] -mx-4 pb-4 px-4">
        <div className="cursor-pointer" onClick={onBack}>
          <ArrowLeft size={16} />
        </div>
        <span className="font-semibold">
          {aiGuidanceSelected
            ? t("aiGuidance.settingAiGuidance.editTitle")
            : t("aiGuidance.settingAiGuidance.title")}
        </span>
      </div>
      <div className="flex">
        <div className="flex-1 flex flex-col gap-4 p-4">
          <Card className="p-0">
            <CardContent className="p-4">
              <Label className="font-semibold text-[13px]" htmlFor="name">
                {t("aiGuidance.settingAiGuidance.name.label")}
              </Label>
              <Input
                disabled={isSuccess}
                id="name"
                type="text"
                placeholder={t("aiGuidance.settingAiGuidance.name.placeholder")}
                required
                value={aiGuidance.name}
                onChange={(e) =>
                  setAIGuidance((prev) => ({ ...prev, name: e.target.value }))
                }
              />
              {errorAiGuidance.name && (
                <p className="mt-2 text-xs text-error">
                  {errorAiGuidance.name}
                </p>
              )}
            </CardContent>
          </Card>
          <Card className="p-0">
            <CardContent className="p-4">
              <Label className="font-semibold text-[13px]" htmlFor="group">
                {t("aiGuidance.settingAiGuidance.team.label")}
              </Label>
              <Select
                disabled={isSuccess || isLoading}
                value={aiGuidance.groupId}
                onValueChange={(value) =>
                  setAIGuidance((prev) => ({ ...prev, groupId: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue
                    placeholder={t(
                      "aiGuidance.settingAiGuidance.team.placeholder"
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  {groupManagementListData.map((group) => (
                    <SelectItem key={group.id} value={group.id}>
                      {group.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errorAiGuidance.group && (
                <p className="mt-2 text-xs text-error">
                  {errorAiGuidance.group}
                </p>
              )}
            </CardContent>
          </Card>
          <Card className="p-0 gap-0">
            <CardHeader className="border-b border-[#E4E4E7] p-4 flex items-center justify-between">
              <CardTitle>
                {t("aiGuidance.settingAiGuidance.guidanceTag.title")}
              </CardTitle>
              <CardAction>
                <Button
                  disabled={isSuccess}
                  onClick={() => {
                    if (aiGuidance.guidanceTags.length < 10)
                      setIsCreateTag(true);
                    else
                      return toast.push(
                        <Notification type={"danger"}>
                          {t("aiGuidance.notification.maxCreateTag")}
                        </Notification>
                      );
                  }}
                  variant="outline"
                  className="border border-primary text-blue-primary"
                >
                  <Plus size={16} />{" "}
                  {t("aiGuidance.settingAiGuidance.guidanceTag.addTag")}
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="p-4">
              {_.isEmpty(aiGuidance.guidanceTags) ? (
                <div className="flex flex-col items-center">
                  <div>
                    <EmptyBox />
                  </div>
                  <div className="text-center">
                    <p className=" font-medium">
                      {t(
                        "aiGuidance.settingAiGuidance.guidanceTag.noTag.label"
                      )}
                    </p>
                    <p className="text-[11px]">
                      {t(
                        "aiGuidance.settingAiGuidance.guidanceTag.noTag.description"
                      )}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="w-full flex flex-col gap-2">
                  {aiGuidance.guidanceTags.map((tag, index) => (
                    <TagItem
                      onEdit={() => handleEditTag(tag)}
                      onDelete={() => handleRemoveTag(tag.id)}
                      setIsEditTag={setIsEditTag}
                      tagIdEdit={getValues("id")}
                      isSuccess={isSuccess}
                      tag={tag}
                      key={index}
                    />
                  ))}
                </div>
              )}
            </CardContent>
            <CardFooter />
          </Card>
        </div>
        <div className="flex-1">
          {(isCreateTag || isEditTag) && (
            <CreateTag
              clearErrors={clearErrors}
              setError={setError}
              guidanceTags={aiGuidance.guidanceTags}
              watch={watch}
              setValue={setValue}
              getValues={getValues}
              onSubmit={handleSubmit(onSubmit)}
              control={control}
              onClose={() => {
                setIsCreateTag(false);
                setIsEditTag(false);
                reset(defaultValues);
              }}
            />
          )}
        </div>
      </div>
      <div className="flex gap-2 border-t border-[#E4E4E7] -mx-4 px-4 pt-4">
        <Button
          variant="primary"
          onClick={handleCreateAIGuidance}
          disabled={isSuccess}
        >
          {aiGuidanceSelected
            ? `${t("aiGuidance.settingAiGuidance.btnUpdate")}`
            : `${t("aiGuidance.settingAiGuidance.btnAdd")}`}
        </Button>
        <Button variant="outline" onClick={onBack}>
          {t("aiGuidance.settingAiGuidance.btnCancel")}
        </Button>
      </div>
      <AlarmUpdateModal
        isOpen={isAlarmUpdate}
        onOpenChange={setIsAlarmUpdate}
        handleSubmit={() => {
          mutateUpdate(aiGuidance);
          setIsAlarmUpdate(false);
        }}
      />
    </div>
  );
};

export default SettingAIGuidance;
