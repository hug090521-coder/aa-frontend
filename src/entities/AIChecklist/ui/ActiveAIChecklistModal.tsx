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
import { type FC } from "react";

import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import type { AIChecklist } from "../types";
import { useToggleAIChecklistActiveService } from "../service/toggleAIChecklistActiveService";
import { CALL_TYPE } from "@/entities/CallHistory/types";

type Props = {
  open: boolean;
  onOpenChange: (value: boolean) => void;
  aiChecklistSelected: AIChecklist | null;
};

export const ActiveAIChecklistModal: FC<Props> = (props) => {
  const { t } = useTranslation();
  const { open, onOpenChange, aiChecklistSelected } = props;

  const { mutateAsync, isPending } = useToggleAIChecklistActiveService();

  const handleActive = async (id: string) => {
    try {
      await mutateAsync({
        id,
        active: !aiChecklistSelected?.active,
        direction: aiChecklistSelected?.direction || CALL_TYPE.CALLIN,
      });
      toast.push(
        <Notification
          // title={t(
          //   `common.${aiChecklistSelected?.active ? "inactiveSuccess" : "activeSuccess"}`
          // )}
          type={"success"}
        >
          {t(
            `aiChecklist.activeModal.${aiChecklistSelected?.active ? "messageSuccessInactivate" : "messageSuccessActivate"}`
          )}
        </Notification>
      );
    } catch (error) {
      errorHandler(error);
    } finally {
      onOpenChange(false);
    }
  };

  if (!aiChecklistSelected) {
    return <></>;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t(
              `aiChecklist.activeModal.${aiChecklistSelected.active ? "titleInactive" : "titleActive"}`,
              {
                name: aiChecklistSelected.name,
              }
            )}
          </DialogTitle>
        </DialogHeader>
        <p
          className="text-sm text-black font-body"
          dangerouslySetInnerHTML={{
            __html: t(
              `aiChecklist.activeModal.${aiChecklistSelected.active ? "messageConfirmInactivate" : "messageConfirmActivate"}`,
              {
                name: aiChecklistSelected.name,
              }
            ),
          }}
        />
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"} type="reset">
              {t("knowledgeBase.deleteTopicModal.btnCancel")}
            </Button>
          </DialogClose>
          <Button
            variant={"primary"}
            disabled={isPending}
            onClick={() => handleActive(aiChecklistSelected.id)}
          >
            {isPending && <Loader2 className="animate-spin" />}
            {t(
              `aiChecklist.activeModal.${aiChecklistSelected.active ? "offActive" : "onActive"}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
