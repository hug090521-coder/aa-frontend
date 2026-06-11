import React, { useState } from "react";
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
import { useTranslation } from "react-i18next";
import { convertSecondToHHMMSS } from "@/utils/formatTime";
import { useCreateMemo } from "../../service/memoService";
import { useCurrentUser } from "@/entities/User/service/userService";
import { cn } from "@/lib/utils";
import { Button } from "@/components/shadcn/button";
import { Notification, toast } from "@/components/ui";

interface TakeNoteDialogProps {
  callId: string;
  time: number;
  duration: number;
  open: boolean;
  onOpen: (val: boolean) => void;
}

const TakeNoteDialog: React.FC<TakeNoteDialogProps> = ({
  callId,
  time,
  duration,
  open,
  onOpen,
}) => {
  const { t } = useTranslation();
  const { data: userData } = useCurrentUser();
  const { mutateAsync: mutateAsyncCreateMemo } = useCreateMemo();

  const [note, setNote] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [noteError, setNoteError] = useState(false);

  const handleNoteChange = (event: any) => {
    setNote(event.target.value);

    if (noteError) setNoteError(false);
  };

  const handleSaveNote = async () => {
    try {
      if (!note.trim()) {
        setNoteError(true);
        return;
      }

      if (!userData) return;
      
      setIsAdding(true);
      setNoteError(false); // clear error if valid
  
      const response = await mutateAsyncCreateMemo({
        callId,
        content: note,
        time: time,
        createdById: userData?.id || "",
      });
  
      if (response) {
        onOpen(false);
        setNote("");
        toast.push(
          <Notification
              // title={t("success")}
              type={"success"}
          >
            {t("callHistoryDetail.memo.addSuccess")}
          </Notification>
        );
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsAdding(false)
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("callHistoryDetail.memo.dialog.title")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              {t("callHistoryDetail.memo.dialog.time")}
            </Label>
            <Input
              readOnly
              tabIndex={-1}
              id="name"
              defaultValue={`${convertSecondToHHMMSS(time)} / ${convertSecondToHHMMSS(duration)}`}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-x-4">
            <Label htmlFor="content" className="text-right">
              {t("callHistoryDetail.memo.dialog.content")}
            </Label>
            <div className="col-span-3">
              <Input
                id="content"
                className={cn("w-full", noteError && "border-red-500")}
                placeholder={t("callHistoryDetail.memo.dialog.placeholder")}
                value={note}
                onChange={handleNoteChange}
                onKeyDown={(e) => {
                  const newValue = e.currentTarget.value.trim()
                  if (e.key === "Enter" && !isAdding && newValue) {
                    handleSaveNote();
                  }
                }}
              />
            </div>
            <div className="col-span-1"></div>
            <div className="col-span-3">
              {noteError && (
                <p className="mt-1 text-sm text-red-500">
                  {t("callHistoryDetail.memo.dialog.error_required")}
                </p>
              )}
            </div>
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{t("callHistoryDetail.memo.dialog.cancelNote")}</Button>
          </DialogClose>
          <Button disabled={isAdding || !note.trim()} type="submit" className="bg-blue-primary" onClick={handleSaveNote}>
            {t("callHistoryDetail.memo.dialog.saveNote")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TakeNoteDialog;
