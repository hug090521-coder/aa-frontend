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
import { Label } from "@/components/shadcn/label";
import PrefixInput from "@/components/template/PrefixInput/PrefixInput";
import useTranslation from "@/utils/hooks/useTranslation";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import { FaRegEdit } from "react-icons/fa";
import { MdClose } from "react-icons/md";
import { TfiControlPause } from "react-icons/tfi";
import { useFormContext } from "react-hook-form";

interface EditLayoutDialogProps {
  isOpen: boolean;
  onOpenChange: Dispatch<SetStateAction<boolean>>;
  handleLayoutEdit: (maxX: number, maxY: number) => void;
}

const EditLayoutDialog = ({
  isOpen,
  onOpenChange,
  handleLayoutEdit,
}: EditLayoutDialogProps) => {
  const { t } = useTranslation();
  const { getValues } = useFormContext<SeatMapForm>();
  const [maxY, setMaxY] = useState("");
  const [maxX, setMaxX] = useState("");
  // const [error, setError] = useState("");
  const [errorX, setErrorX] = useState("");
  const [errorY, setErrorY] = useState("");

  useEffect(() => {
    if (isOpen) {
      setMaxX(String(getValues("maxX")));
      setMaxY(String(getValues("maxY")));
    }
  }, [isOpen, getValues]);

  const handleUpdate = () => {
    if (!maxX || +maxX <= 0 || +maxX > 10) {
      return setErrorX(t("settingSeatMap.seatMap.errorMessage.layout.x"));
    } else setErrorX("");
    if (!maxY || +maxY <= 0 || +maxY > 10) {
      return setErrorY(t("settingSeatMap.seatMap.errorMessage.layout.y"));
    } else setErrorY("");
    handleLayoutEdit(+maxX, +maxY);
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogTrigger asChild>
          <Button
            className="w-9 h-9 flex border-l border-l-[#E4E4E7] rounded-l-none"
            variant="outline"
          >
            <FaRegEdit size={16} className="m-auto" />
          </Button>
        </DialogTrigger>
        <DialogContent
          className="sm:max-w-[440px]"
          onPointerDownOutside={() => {
            setMaxX(String(getValues("maxX")));
            setMaxY(String(getValues("maxY")));
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {t("settingSeatMap.seatMap.dialog.layoutEdit.title")}
            </DialogTitle>
            <DialogDescription
              className="text-[13px] text-black"
              dangerouslySetInnerHTML={{
                __html: t(
                  "settingSeatMap.seatMap.dialog.layoutEdit.description"
                ),
              }}
            />
          </DialogHeader>
          <div>
            <Label className="text-[13px] font-medium ">
              {t("settingSeatMap.seatMap.gridLayout")}
            </Label>
            <div className="flex gap-2 items-center mt-2">
              <div className="relative">
                <PrefixInput
                  type="number"
                  value={maxY || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    // if (val === "" || (Number(val) <= 10 && Number(val) > 0))
                    setMaxY(val);
                  }}
                  prefixIcon={<TfiControlPause size={16} />}
                />
                {errorY && (
                  <p className="absolute mt-2 text-xs text-error">{errorY}</p>
                )}
              </div>
              <MdClose size={16} color="black" />
              <div className="relative">
                <PrefixInput
                  type="number"
                  value={maxX || ""}
                  onChange={(e) => {
                    const val = e.target.value;
                    setMaxX(val);
                  }}
                  prefixIcon={
                    <TfiControlPause className="rotate-90" size={16} />
                  }
                />
                {errorX && (
                  <p className="absolute mt-2 text-xs text-error">{errorX}</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter className="text-black mt-7">
            <DialogClose asChild>
              <Button
                type="button"
                variant="outline"
                className="text-[13px] font-medium"
                onClick={() => {
                  setMaxX(String(getValues("maxX")));
                  setMaxY(String(getValues("maxY")));
                }}
              >
                {t("settingSeatMap.seatMap.dialog.layoutEdit.btnCancel")}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              variant="primary"
              className="text-[13px] font-medium"
              onClick={handleUpdate}
            >
              {t("settingSeatMap.seatMap.dialog.layoutEdit.btnUpdate")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EditLayoutDialog;
