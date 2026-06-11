import { Button } from "@/components/shadcn/button";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Badge } from "@/components/shadcn/badge";
import { useTranslation } from "react-i18next";

type Props = {
  existingKeywords: AlertKeyword[];
  onBack: () => void;
  onSubmit: () => void;
};

function ReplaceKeywordConfirmModal({
  existingKeywords,
  onBack,
  onSubmit,
}: Props) {
  const { t } = useTranslation();
  return (
    <>
      <DialogHeader>
        {/* <DialogTitle>{t("keywordsTab.dialog.duplicateKeyword.validKeywordMessage")}</DialogTitle> */}
        <DialogDescription>
          {t("keywordsTab.dialog.duplicateKeyword.validKeywordMessageDescription")}
        </DialogDescription>
      </DialogHeader>
      <div className="mb-4">
        <div className="flex flex-wrap gap-2 max-h-[74px] overflow-auto">
          {existingKeywords.length > 0 ? (
            existingKeywords.map((keyword, index) => (
              <Badge
                key={index}
                variant={"outline"}
                className="py-1 px-3 h-8 text-[13px] text-dark-text-primary"
              >
                {keyword.text}
              </Badge>
            ))
          ) : (
            <span className="text-red-500">Không có từ khóa trùng lặp</span>
          )}
        </div>
      </div>
      <DialogFooter>
        <div className="w-full flex items-center justify-between">
          <Button variant={"outline"} onClick={onBack}>
            {t("keywordsTab.dialog.duplicateKeyword.back")}
          </Button>
          <div className="flex gap-2">
            <DialogClose asChild>
              <Button variant="outline">{t("keywordsTab.dialog.duplicateKeyword.cancel")}</Button>
            </DialogClose>
            <Button className="bg-blue-primary" onClick={onSubmit}>{t("keywordsTab.dialog.duplicateKeyword.confirmAndReplace")}</Button>
          </div>
        </div>
      </DialogFooter>
    </>
  );
}

export default ReplaceKeywordConfirmModal;
