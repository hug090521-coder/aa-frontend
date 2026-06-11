import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import useTranslation from "@/utils/hooks/useTranslation";
import { useState, type Dispatch, type SetStateAction } from "react";
import stringWidth from "string-width";

interface DialogProps {
  isOpen: boolean;
  handleAdd: (value: string) => void;
  setOpen: Dispatch<SetStateAction<boolean>>;
  addFiled: "floor" | "branch" | null;
  branches: string[];
  floors: string[];
}

const AdditionalBranchFloorDialog = ({
  isOpen,
  handleAdd,
  setOpen,
  addFiled,
  floors,
  branches,
}: DialogProps) => {
  const { t } = useTranslation();
  const [error, setError] = useState("");
  const [value, setValue] = useState("");

  const handleAddValue = () => {
    const trimmed = value.trim();
    if (!trimmed) {
      return setError(
        t(`settingSeatMap.seatMap.errorMessage.${addFiled}.required`)
      );
    }

    // Unique
    const list = addFiled === "branch" ? branches : floors;
    // const key = addFiled === "branch" ? "existedBranch" : "existedFloor";
    if (list.some((item) => item.toLowerCase() === trimmed.toLowerCase())) {
      return setError(
        t(`settingSeatMap.seatMap.errorMessage.${addFiled}.existing`)
      );
    }

    if (stringWidth(trimmed) > 30) {
      return setError(
        t(`settingSeatMap.seatMap.errorMessage.${addFiled}.maxLength`, {
          fullWidth: 15,
          halfWidth: 30,
        })
      );
    }

    // All good
    setValue("");
    setError("");
    handleAdd(trimmed);
  };

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        setError("");
        setValue("");
        setOpen(open);
      }}
    >
      <DialogContent
        className="sm:max-w-[425px]"
        onPointerDownOutside={() => {
          setError("");
          setValue("");
        }}
        onEscapeKeyDown={() => {
          setError("");
          setValue("");
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {addFiled === "branch"
              ? t("settingSeatMap.seatMap.dialog.addBranch.title")
              : t("settingSeatMap.seatMap.dialog.addFloor.title")}
          </DialogTitle>
        </DialogHeader>
        <div>
          <Label className="text-[13px] text-black font-medium">
            {addFiled === "branch"
              ? t("settingSeatMap.seatMap.dialog.addBranch.label")
              : t("settingSeatMap.seatMap.dialog.addFloor.label")}
          </Label>
          <>
            <Input
              placeholder={
                addFiled === "branch"
                  ? t("settingSeatMap.seatMap.dialog.addBranch.placeholder")
                  : t("settingSeatMap.seatMap.dialog.addFloor.placeholder")
              }
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            {error && <p className="mt-2 text-xs text-error">{error}</p>}
          </>
        </div>
        <DialogFooter className="mt-4 flex justify-end space-x-2">
          <DialogClose>
            <Button
              onClick={() => {
                setError("");
                setValue("");
              }}
              variant="outline"
            >
              {t("settingSeatMap.seatMap.dialog.addBranch.btnCancel")}
            </Button>
          </DialogClose>
          <Button onClick={handleAddValue} variant={"primary"}>
            {t("settingSeatMap.seatMap.dialog.addBranch.btnAdd")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AdditionalBranchFloorDialog;
