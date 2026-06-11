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
import { type FC } from "react";
import useTranslation from "@/utils/hooks/useTranslation";

type CloseCreateTagModalProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  handleSubmit: () => void;
};

export const AlarmUpdateModal: FC<CloseCreateTagModalProps> = (props) => {
  const { t } = useTranslation();
  const { isOpen, onOpenChange, handleSubmit } = props;
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("aiGuidance.modalAlarmUpdate.title")}</DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t("aiGuidance.modalAlarmUpdate.description"),
            }}
          />
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"}>
              {t("aiGuidance.modalAlarmUpdate.btnCancel")}
            </Button>
          </DialogClose>
          <Button variant={"primary"} onClick={handleSubmit}>
            {t("aiGuidance.modalAlarmUpdate.btnSubmit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
