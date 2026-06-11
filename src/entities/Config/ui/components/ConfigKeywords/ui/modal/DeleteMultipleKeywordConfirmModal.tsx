import { useTranslation } from "react-i18next";
import { useDeleteAlertKeyword } from "../../services/configKeywordsService";
import { errorHandler } from "@/helpers/errorHandler";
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
import { Notification, toast } from "@/components/ui";

type Props = {
  isOpen: boolean;
  keywordList?: string[];
  clearAllSelectedId: () => void;
  onClose: () => void;
};

function DeleteMultipleKeywordConfirmModal({
  isOpen,
  keywordList,
  clearAllSelectedId,
  onClose,
}: Props) {
  const { t } = useTranslation();

  const { mutateAsync: mutateAsyncDeleteKeyword } = useDeleteAlertKeyword();
  const handleClose = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  const handleDelete = async () => {
    try {
      if (!keywordList?.length) {
        toast.push(
          <Notification
              // title={t("keywordsTab.dialog.multipleDelete.deleteErrorTitle.deleteErrorTitle")}
              type={"danger"}
          >
            {t("keywordsTab.dialog.multipleDelete.deleteErrorDescription")}
          </Notification>
        );
        
        return;
      }
      await mutateAsyncDeleteKeyword(keywordList);

      onClose();

      toast.push(
        <Notification
          // title={t("keywordsTab.dialog.multipleDelete.deleteSuccessTitle")}
          type={"success"}
        >
          {t("keywordsTab.dialog.multipleDelete.deleteSuccessDescription")}
        </Notification>
      )

      clearAllSelectedId();
    } catch (error) {
      errorHandler(error);
      toast.push(
        <Notification
          // title={t("keywordsTab.dialog.multipleDelete.deleteErrorTitle.deleteErrorTitle")}
          type={"danger"}
        >
          {t("keywordsTab.dialog.multipleDelete.deleteErrorDescription")}
        </Notification>
      )
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>
            {t("keywordsTab.dialog.multipleDelete.title")}
          </DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t("keywordsTab.dialog.multipleDelete.description", {
                quantity: keywordList?.length,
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

export default DeleteMultipleKeywordConfirmModal;
