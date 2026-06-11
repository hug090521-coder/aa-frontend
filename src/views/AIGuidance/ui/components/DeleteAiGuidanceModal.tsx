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
import { type FC } from "react";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import { useDeleteAiGuidance } from "../../service/aiGuidance";

type DeleteAiGuidanceModalProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  aiGuidanceSelected: AiGuidanceTable | null;
};

export const DeleteAiGuidanceModal: FC<DeleteAiGuidanceModalProps> = (
  props
) => {
  const { t } = useTranslation();
  const { isOpen, onOpenChange, aiGuidanceSelected } = props;

  const { mutate, isPending } = useDeleteAiGuidance();

  const handleDelete = (id: string) => {
    try {
      mutate(id);
    } catch (error) {
      errorHandler(error);
    } finally {
      toast.push(
        <Notification 
        // title={t("common.deleteSuccess")} 
        type={"success"}>
          {t("aiGuidance.modalDelete.success")}
        </Notification>
      );
      onOpenChange(false);
    }
  };

  if (!aiGuidanceSelected) {
    return <></>;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("aiGuidance.modalDelete.title")}</DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t("aiGuidance.modalDelete.description", {
                name: aiGuidanceSelected.name,
              }),
            }}
          />
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"}>
              {t("aiGuidance.modalDelete.btnCancel")}
            </Button>
          </DialogClose>
          <Button
            variant={"destructive"}
            disabled={isPending}
            onClick={() => handleDelete(aiGuidanceSelected.id)}
          >
            {isPending && <Loader2 className="animate-spin" />}
            {t("aiGuidance.modalDelete.btnDelete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
