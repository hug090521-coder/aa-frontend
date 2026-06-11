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
import { useTranslation } from "react-i18next";
import { errorHandler } from "@/helpers/errorHandler";
import { useDeleteAlertKeyword } from "../../services/configKeywordsService";
import { Notification, toast } from "@/components/ui";

type Props = {
  isOpen: boolean;
  keywordData?: AlertKeyword;
  onClose: () => void;
};

function DeleteKeywordConfirmModal({ isOpen, keywordData, onClose }: Props) {
  const { t } = useTranslation();

  const { mutateAsync: mutateAsyncDeleteKeyword } = useDeleteAlertKeyword();
  const handleClose = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleDelete = async () => {
    if (!keywordData) return

    const formatId: string[] = [keywordData.id];

    try {
      if (!formatId.length) {
        toast.push(
          <Notification
              // title={t("keywordsTab.dialog.delete.deleteErrorTitle.deleteErrorTitle")}
              type={"danger"}
          >
            {t("keywordsTab.dialog.delete.deleteErrorDescription")}
          </Notification>
        );
        return;
      }
      await mutateAsyncDeleteKeyword(formatId);

      onClose();

      toast.push(
        <Notification
            // title={t("keywordsTab.dialog.delete.deleteSuccessTitle")}
            type={"success"}
        >
          {t("keywordsTab.dialog.delete.deleteSuccessDescription")}
        </Notification>
      );
    } catch (error) {
      errorHandler(error);

      toast.push(
        <Notification
            // title={t("keywordsTab.dialog.delete.deleteErrorTitle.deleteErrorTitle")}
            type={"danger"}
        >
          {t("keywordsTab.dialog.delete.deleteErrorDescription")}
        </Notification>
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>
            {t("keywordsTab.dialog.delete.title")}
          </DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t("keywordsTab.dialog.delete.description", {
                keyword: keywordData?.text,
              }),
            }}
          />
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("common.cancel")}</Button>
          </DialogClose>
          <Button variant="destructive" onClick={handleDelete}>
            {t("common.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteKeywordConfirmModal;
