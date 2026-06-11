import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type FC } from "react";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import { Label } from "@/components/shadcn/label";
import { Input } from "@/components/shadcn/input";
import { useDuplicateAiGuidance } from "../../service/aiGuidance";
import { useQueryClient } from "@tanstack/react-query";

type DuplicateAiGuidanceModalProps = {
  isOpened: boolean;
  onOpen: (value: boolean) => void;
  aiGuidanceSelected: Pick<AiGuidance, "id" | "name"> | null;
};

export const DuplicateAiGuidanceModal: FC<DuplicateAiGuidanceModalProps> = (
  props
) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { isOpened, onOpen, aiGuidanceSelected } = props;

  const [name, setName] = useState<string>("");
  const [validateErrorName, setValidateErrorName] = useState<{
    isError: boolean;
    message: string;
  }>({
    isError: false,
    message: "",
  });
  const nameInputRef = useRef<HTMLInputElement>(null);

  const { mutateAsync, isPending } = useDuplicateAiGuidance({
    onSuccess: () => {
      toast.push(
        <Notification type={"success"}>
          {t("aiGuidance.notification.createSuccess")}
        </Notification>
      );
      onOpen(false);
      clearState();
      queryClient.invalidateQueries({ queryKey: ["aiGuidancesByPage"] });
      queryClient.invalidateQueries({ queryKey: ["allAiGuidancesActive"] });
    },
    onError: (error: any) => {
      const dataErrors = error?.response.errors[0].data;
      setValidateErrorName({
        isError: true,
        message: t(`errors.${error?.response.errors[0].code}`, {
          name: dataErrors?.name,
          groupName: dataErrors?.groupName,
        }),
      });
    },
  });

  const onChangeName = (val: string) => {
    setName(val);
    if (val?.trim()) {
      setValidateErrorName({ isError: false, message: "" });
    } else {
      setValidateErrorName({
        isError: true,
        message: t("aiGuidance.settingAiGuidance.errorMessage.name.required"),
      });
    }
  };

  const handleOnOpenChange = (val: boolean) => {
    onOpen(val);
    clearState();
  };

  const clearState = () => {
    setName("");
    setValidateErrorName({ isError: false, message: "" });
  };

  const handleDuplicate = async (id: string) => {
    if (!name.trim()) return;
    await mutateAsync({
      id,
      name: name.trim(),
    });
  };

  useEffect(() => {
    if (aiGuidanceSelected) {
      setName(`${aiGuidanceSelected.name} (Copy)`);
    }
  }, [aiGuidanceSelected]);

  if (!aiGuidanceSelected) {
    return <></>;
  }

  return (
    <Dialog open={isOpened} onOpenChange={handleOnOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("aiGuidance.modalDuplicate.title")}</DialogTitle>
        </DialogHeader>
        <div className="grid w-full mt-8 items-center gap-2">
          <Label htmlFor="name" className="text-black font-semibold">
            {t("aiGuidance.settingAiGuidance.name.label")}
            <span className="text-red-500 basis-1/12"> *</span>
          </Label>
          <Input
            type="text"
            id="name"
            placeholder={t("aiGuidance.settingAiGuidance.name.placeholder")}
            value={name}
            onChange={(e) => onChangeName(e.target.value)}
            ref={nameInputRef}
          />
          {validateErrorName.isError && (
            <span className="text-red-500 text-xs">
              {validateErrorName.message}
            </span>
          )}
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"} type="reset">
              {t("common.cancel")}
            </Button>
          </DialogClose>
          <Button
            variant={"primary"}
            disabled={isPending}
            onClick={() => handleDuplicate(aiGuidanceSelected.id)}
          >
            {isPending && <Loader2 className="animate-spin" />}
            {t("common.add")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
