import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useMemo, useState, type FC } from "react";

import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import {
  useGetAllAiGuidancesActive,
  useUpdateAiGuidanceActive,
} from "../../service/aiGuidance";

type ActiveAiGuidanceModalProps = {
  isOpened: boolean;
  onOpen: (value: boolean) => void;
  aiGuidanceSelected: Omit<
    AiGuidanceTable,
    "createdAt" | "guidanceTags"
  > | null;
};

export const ActiveAiGuidanceModal: FC<ActiveAiGuidanceModalProps> = (
  props
) => {
  const { t } = useTranslation();
  const { isOpened, onOpen, aiGuidanceSelected } = props;
  const [isLoading, setIsLoading] = useState(false);
  const { data } = useGetAllAiGuidancesActive();
  const { mutateAsync } = useUpdateAiGuidanceActive();

  const handleActive = async (id: string) => {
    setIsLoading(true);
    if (aiGuidanceSelected) {
      try {
        await mutateAsync({
          id,
          active: !aiGuidanceSelected.active,
          groupId: aiGuidanceSelected.groupId,
        });
      } catch (error) {
        errorHandler(error);
      } finally {
        setIsLoading(false);
        toast.push(
          <Notification
            // title={t(
            //   `common.${aiGuidanceSelected.active ? "inactiveSuccess" : "activeSuccess"}`
            // )}
            type={"success"}
          >
            {t(
              `aiGuidance.notification.${aiGuidanceSelected.active ? "inactiveSuccess" : "activeSuccess"}`
            )}
          </Notification>
        );
        onOpen(false);
      }
    }
  };
  const title = useMemo(() => {
    const guidanceActivated = data?.find(
      (item) =>
        item.groupId === aiGuidanceSelected?.groupId &&
        item.id !== aiGuidanceSelected.id
    );
    if (guidanceActivated) {
      return t("aiGuidance.modalActive.changeAiGuidance");
    } else {
      if (aiGuidanceSelected?.active) {
        return t("aiGuidance.modalActive.confirmInactive");
      } else
        return t("aiGuidance.modalActive.confirmActive");
    }
  }, [data, aiGuidanceSelected, t]);

  const prompt = useMemo(() => {
    const guidanceActivated = data?.find(
      (item) =>
        item.groupId === aiGuidanceSelected?.groupId &&
        item.id !== aiGuidanceSelected.id
    );
    if (guidanceActivated) {
      return t("aiGuidance.modalActive.activeSpecialPrompt", {
        groupName: aiGuidanceSelected?.groupName || "",
        guidanceActivatedName: guidanceActivated.name,
        guidanceSelectedName: aiGuidanceSelected?.name || "",
      });
    } else {
      if (aiGuidanceSelected?.active) {
        return t("aiGuidance.modalActive.inactivePrompt", {
          guidanceSelectedName: aiGuidanceSelected?.name || "",
          groupName: aiGuidanceSelected?.groupName || "",
        });
      } else
        return t("aiGuidance.modalActive.activePrompt", {
          guidanceSelectedName: aiGuidanceSelected?.name || "",
          groupName: aiGuidanceSelected?.groupName || "",
        });
    }
  }, [data, aiGuidanceSelected, t]);

  if (!aiGuidanceSelected) {
    return <></>;
  }

  return (
    <Dialog open={isOpened} onOpenChange={onOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {title}
          </DialogTitle>
        </DialogHeader>
        <DialogDescription dangerouslySetInnerHTML={{ __html: prompt }} />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"} type="reset">
              {t("knowledgeBase.deleteTopicModal.btnCancel")}
            </Button>
          </DialogClose>
          <Button
            variant={"primary"}
            disabled={isLoading}
            onClick={() => handleActive(aiGuidanceSelected.id)}
          >
            {isLoading && <Loader2 className="animate-spin" />}
            {aiGuidanceSelected.active
              ? t("aiGuidance.modalActive.btnSubmit")
              : t("aiGuidance.modalActive.btnActive")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
