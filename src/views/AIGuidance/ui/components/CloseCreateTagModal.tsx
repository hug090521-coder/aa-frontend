import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { type FC } from "react";
import useTranslation from "@/utils/hooks/useTranslation";
import { X } from "lucide-react";

type CloseCreateTagModalProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  handleClose: () => void;
};

export const CloseCreateTagModal: FC<CloseCreateTagModalProps> = (props) => {
  const { t } = useTranslation();
  const { isOpen, onOpenChange, handleClose } = props;
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button className="w-8 h-8" variant={"outline"} type="button">
          <X size={16} />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("aiGuidance.modalCloseCreateTag.title")}</DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t("aiGuidance.modalCloseCreateTag.description"),
            }}
          />
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"}>
              {t("aiGuidance.modalCloseCreateTag.btnCancel")}
            </Button>
          </DialogClose>
          <Button variant={"destructive"} onClick={handleClose}>
            {t("aiGuidance.modalCloseCreateTag.btnSubmit")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
