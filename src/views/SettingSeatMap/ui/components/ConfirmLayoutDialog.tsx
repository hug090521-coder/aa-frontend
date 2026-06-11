import { Badge } from "@/components/shadcn/badge";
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
import { Label } from "@/components/shadcn/label";
import useTranslation from "@/utils/hooks/useTranslation";
import { ChevronLeft, Monitor } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";

interface ConfirmLayoutDialogProps {
  isOpen: boolean;
  setOpen: Dispatch<SetStateAction<boolean>>;
  erasedNodes: SeatNode[];
  onBack: () => void;
  handleConfirm: () => void;
}

const ConfirmLayoutDialog = ({
  isOpen,
  setOpen,
  erasedNodes,
  onBack,
  handleConfirm,
}: ConfirmLayoutDialogProps) => {
  const { t } = useTranslation();

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t("settingSeatMap.seatMap.dialog.deleteSeat.confirmDelete")}
          </DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t(
                "settingSeatMap.seatMap.dialog.deleteSeat.descriptionDelete",
                {
                  number: erasedNodes.length,
                }
              ),
            }}
          />
        </DialogHeader>
        <div className="flex flex-col gap-2">
          <Label className="text-[13px] text-black font-medium">
            {/* Phạm vi ảnh hưởng */}
            {t("settingSeatMap.seatMap.dialog.deleteSeat.influenceScope")}
          </Label>
          <div className="flex flex-wrap gap-1">
            {erasedNodes.map((node) => (
              <Badge
                key={node.id}
                variant={"secondary"}
                className="text-[13px] flex gap-[6px] font-normal"
              >
                <Monitor size={14} />
                {node.data.seatId}
              </Badge>
            ))}
          </div>
        </div>
        <DialogFooter className="mt-4 flex !justify-between text-black">
          <Button variant="outline" onClick={onBack}>
            <ChevronLeft size={16} />
            {t("common.back")}
          </Button>
          <div className="flex gap-2">
            <DialogClose>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button onClick={handleConfirm} variant={"primary"}>
              {t("settingSeatMap.seatMap.dialog.deleteSeat.confirm")}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmLayoutDialog;
