import { Tooltip } from "@/components/ui";
import { useReactFlow } from "@xyflow/react";
import { FaRegEdit } from "react-icons/fa";
import { LuTrash } from "react-icons/lu";
import { RxDesktop } from "react-icons/rx";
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
import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";
import { Input } from "@/components/shadcn/input";
import useTranslation from "@/utils/hooks/useTranslation";
import { cn } from "@/lib/utils";
import useSeatMap from "../../lib/useSeatMap";

const Seat = ({
  seatId,
  id,
  extension,
  isError = false,
}: {
  seatId: string;
  id: string;
  extension: string;
  isError?: boolean;
}) => {
  const { t } = useTranslation();
  const [openEdit, setOpenEdit] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const { useSeatMethods } = useSeatMap();
  const { handleSubmit, control, setError } = useSeatMethods(
    id,
    extension,
    seatId
  );
  const { updateNode, setNodes, getNodes } = useReactFlow();
  const handleDelete = (id: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
  };
  const onSubmit = (data: { seatId: string; extension: string }) => {
    const trimmedSeatId = data.seatId.trim();
    const trimmedExtension = data.extension.trim();

    // Validate seatId uniqueness
    const isDuplicateSeatId = getNodes().some(
      (node) =>
        (node.data as { seatId: string }).seatId.trim().toLowerCase() ===
        trimmedSeatId.toLowerCase()
    );
    if (
      trimmedSeatId.toLocaleLowerCase() !== seatId.toLocaleLowerCase() &&
      isDuplicateSeatId
    )
      return setError("seatId", {
        message: t("settingSeatMap.seatMap.errorMessage.seatId.existing"),
      });

    //extension validation
    const isDuplicateExtension = getNodes().some(
      (node) =>
        (node.data as { extension: string }).extension.trim().toLowerCase() ===
        trimmedExtension.toLowerCase()
    );
    if (
      trimmedExtension.toLocaleLowerCase() !== extension.toLocaleLowerCase() &&
      isDuplicateExtension
    )
      return setError("extension", {
        message: t("settingSeatMap.seatMap.errorMessage.extension.existing"),
      });

    updateNode(id, {
      data: {
        seatId: trimmedSeatId,
        extension: data.extension,
      },
    });
    setOpenEdit(false);
  };

  useEffect(() => {
    if (!seatId && !extension) setOpenEdit(true);
  }, []);

  const handleClose = () => {
    const lastNode = getNodes().at(-1);
    const seatId = lastNode?.data.seatId;
    const extension = lastNode?.data.seatId;
    if (!seatId && !extension) {
      setNodes((nds) => nds.slice(0, -1));
    }
  };
  return (
    <div
      className={cn(
        "w-[130px] h-[138px] border border-[#E4E4E7] rounded-lg bg-white overflow-hidden text-[10px] flex flex-col items-center gap-[6px] justify-end p-2",
        isError && "border-2 border-[#EB4441]"
      )}
    >
      <div className="w-10 h-10 rounded-full bg-blue-primary/5 flex justify-center items-center text-blue-primary">
        <RxDesktop size={21} />
      </div>
      <Tooltip title={seatId} className="text-[8px]">
        <p className="text-black text-[10px] max-w-[113px] truncate">
          {extension}
        </p>
      </Tooltip>
      <div className="flex gap-[6px] flex-1 items-end">
        <Dialog open={openEdit} onOpenChange={setOpenEdit}>
          <DialogTrigger asChild>
            <Button className="w-8 h-8 rounded-full bg-[#F4F4F5] text-black">
              <FaRegEdit size={16} />
            </Button>
          </DialogTrigger>
          <DialogContent
            className="sm:max-w-[440px]"
            onPointerDownOutside={handleClose}
            onEscapeKeyDown={handleClose}
            onClose={handleClose}
          >
            <form
              action=""
              onSubmit={handleSubmit(onSubmit)}
              className="flex flex-col gap-4 text-black"
            >
              <DialogHeader>
                <DialogTitle className="text-base font-semibold">
                  {t("settingSeatMap.seatMap.dialog.editSeat.title")}
                </DialogTitle>
              </DialogHeader>
              <div>
                <Label className="text-[13px] font-medium">
                  {t("settingSeatMap.seatMap.dialog.editSeat.seatId")}
                </Label>
                <Controller
                  control={control}
                  name="seatId"
                  render={({ field, fieldState }) => (
                    <>
                      <Input
                        type="text"
                        {...field}
                        placeholder={t(
                          "settingSeatMap.seatMap.dialog.editSeat.placeholderSeatId"
                        )}
                      />
                      {fieldState.error && (
                        <p className="mt-2 text-xs text-error">
                          {fieldState.error?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
              <div>
                <Label className="text-[13px] font-medium">
                  {t("settingSeatMap.seatMap.dialog.editSeat.extension")}
                </Label>
                <Controller
                  control={control}
                  name="extension"
                  render={({ field, fieldState }) => (
                    <>
                      <Input
                        type="text"
                        {...field}
                        placeholder={t(
                          "settingSeatMap.seatMap.dialog.editSeat.placeholderExt"
                        )}
                      />
                      {fieldState.error && (
                        <p className="mt-2 text-xs text-error">
                          {fieldState.error?.message}
                        </p>
                      )}
                    </>
                  )}
                />
              </div>
              <DialogFooter className="text-black mt-4">
                <DialogClose>
                  <Button
                    type="button"
                    variant="outline"
                    className="text-[13px] font-medium"
                    onClick={handleClose}
                  >
                    {t("settingSeatMap.seatMap.dialog.editSeat.btnCancel")}
                  </Button>
                </DialogClose>
                <Button
                  type="submit"
                  variant="primary"
                  className="text-[13px] font-medium"
                >
                  {t("settingSeatMap.seatMap.dialog.editSeat.btnUpdate")}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
        <Dialog open={openDelete} onOpenChange={setOpenDelete}>
          <DialogTrigger asChild>
            <Button className="w-8 h-8 rounded-full bg-[#F4F4F5] text-black cursor-pointer">
              <LuTrash size={16} />
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[440px]">
            <DialogHeader>
              <DialogTitle className="text-base font-semibold">
                {t("settingSeatMap.seatMap.dialog.deleteSeat.title")}
              </DialogTitle>
              <DialogDescription
                dangerouslySetInnerHTML={{
                  __html: t(
                    "settingSeatMap.seatMap.dialog.deleteSeat.description",
                    {
                      seatId,
                    }
                  ),
                }}
              />
            </DialogHeader>
            <DialogFooter className="text-black mt-4">
              <DialogClose>
                <Button
                  type="button"
                  variant="outline"
                  className="text-[13px] font-medium"
                >
                  {t("settingSeatMap.seatMap.dialog.deleteSeat.btnCancel")}
                </Button>
              </DialogClose>
              <Button
                type="submit"
                variant="destructive"
                className="text-[13px] font-medium"
                onClick={() => handleDelete(id)}
              >
                {t("settingSeatMap.seatMap.dialog.deleteSeat.btnDelete")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default Seat;
