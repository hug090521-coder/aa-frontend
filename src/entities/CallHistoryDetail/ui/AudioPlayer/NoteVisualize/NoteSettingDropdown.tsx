import { useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { Pen, Trash } from "lucide-react";
import type { TMemoList } from "@/entities/CallHistoryDetail/types/memo.type";
import { useTranslation } from "react-i18next";
import ConfirmDialog from "@/components/template/ConfirmDialog";
import { PermissionCode } from "@/@types/users";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";

interface Props {
  noteData: TMemoList;
  currentUserId?: string;
  children: React.ReactNode;
  onDeleteNote: (note_id: string) => void;
  onReply: (username: string) => void;
  onShowUpdateNote: (id: string, note: string) => void;
}

function SettingDropdown({
  noteData,
  currentUserId,
  onDeleteNote,
  onReply,
  onShowUpdateNote,
  children,
}: Props) {
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const { t } = useTranslation();

  return (
    <Popover>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-32 !p-0 z-10">
        {noteData.createdBy.id === currentUserId && (
          <>
            <RequiredPermissionsWrapper
              permissions={PermissionCode.EDIT_COMMENTS}
            >
              <div
                className="flex gap-3 items-center px-3 py-2 hover:bg-gray-200 transition-all hover:cursor-pointer select-none"
                onClick={() => onShowUpdateNote(noteData.id, noteData.content)}
              >
                <Pen className="h-4 w-4" />
                <span className="text-xs">{t("callHistoryDetail.callSummary.btnEdit")}</span>
              </div>
            </RequiredPermissionsWrapper>
            <ConfirmDialog
              title={t("callHistoryDetail.memo.dialog.confirmDelete")}
              description={t("callHistoryDetail.memo.dialog.descriptionDelete")}
              open={openDeleteDialog}
              handleOpenChange={setOpenDeleteDialog}
              handleConfirm={() => {
                onDeleteNote(noteData.id);
                setOpenDeleteDialog(false);
              }}
              confirmButton={{
                text:t("callHistoryDetail.memo.dialog.btnDelete"),
                variant: "destructive",
              }}
            >
              <RequiredPermissionsWrapper
                permissions={PermissionCode.DELETE_COMMENTS}
              >
                <div
                  className="flex gap-3 items-center px-3 py-2 hover:bg-gray-200 transition-all hover:cursor-pointer select-none"
                  onClick={() => setOpenDeleteDialog(true)}
                >
                  <Trash className="h-4 w-4 text-red-500" />
                  <span className="text-xs text-red-500">{t("common.delete")}</span>
                </div>
              </RequiredPermissionsWrapper>
            </ConfirmDialog>
          </>
        ) 
        // : (
        //   <div className="">
        //     <div
        //       className="flex gap-3 items-center px-3 py-2 hover:bg-gray-200 transition-all hover:cursor-pointer select-none"
        //       onClick={() => onReply(noteData.createdBy.username)}
        //     >
        //       <Reply className="h-4 w-4" />
        //       <span className="text-xs">{t("reply")}</span>
        //     </div>
        //   </div>
        // )
        }
      </PopoverContent>
    </Popover>
  );
}

export default SettingDropdown;
