import React, { useMemo, useRef, useState } from "react";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { Button } from "@/components/shadcn/button";
import { Ellipsis, X } from "lucide-react";
import { Input } from "@/components/shadcn/input";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import SettingDropdown from "./NoteSettingDropdown";
import type { TMemoList } from "@/entities/CallHistoryDetail/types/memo.type";
import { useTranslation } from "react-i18next";
import { useCurrentUser } from "@/entities/User/service/userService";
import { formatDistanceToNow } from "date-fns";
import { enUS } from "date-fns/locale";
import { useUpdateMemo } from "@/entities/CallHistoryDetail/service/memoService";
import { PermissionCode } from "@/@types/users";
import { usePermissions } from "@/hooks/usePermissions";
import { convertSecond } from "@/utils/formatTime";
import { Separator } from "@/components/shadcn/separator";

const formatToMinute = (secs: number) => Math.floor(secs / 60) % 60;
import { localeTimeMapping } from "@/utils/formatTime";
import { Notification, toast } from "@/components/ui";

interface INoteListFilted {
  time: number;
  data: TMemoList[];
}

interface INoteUpdate {
  id: string;
  content: string;
  isShowUpdate: boolean;
}

interface NotePopoverProps {
  isAddingMemo: boolean;
  tooltipSelected: INoteListFilted;
  tooltipPosition: { x: number; y: number };
  tooltipVisible: boolean;
  noteText: string;
  setTooltipSelected: (data: INoteListFilted) => void;
  setTooltipVisible: (visible: boolean) => void;
  setNoteText: (text: string) => void;
  handleSendNote: () => void;
  onDeleteNote: (note_id: string) => void;
  duration: number;
}

const NotePopover: React.FC<NotePopoverProps> = ({
  isAddingMemo,
  tooltipSelected,
  tooltipPosition,
  tooltipVisible,
  noteText,
  setTooltipSelected,
  setTooltipVisible,
  setNoteText,
  handleSendNote,
  onDeleteNote,
  duration,
}) => {
  const { t, i18n } = useTranslation();
  const { data: userData } = useCurrentUser();
  const { hasPermission } = usePermissions();
  const hasAddCommentPermission = hasPermission(PermissionCode.ADD_COMMENTS)
  const currentLocale = localeTimeMapping[i18n.language] || enUS;

  const noteInputRef = useRef<HTMLInputElement>(null);
  const { mutateAsync: mutateAsyncUpdateMemo } = useUpdateMemo();
  const [updateNoteState, setUpdateNoteState] = useState<INoteUpdate>({
    id: "",
    content: "",
    isShowUpdate: false,
  });
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  const handleShowUpdateNote = (note_id: string, currentContent: string) => {
    setUpdateNoteState({
      id: note_id,
      content: currentContent,
      isShowUpdate: true,
    });
  };

  const handleUpdateNote = async () => {
    try {
      setIsUpdating(true);
      const response = await mutateAsyncUpdateMemo({
        id: updateNoteState.id,
        content: updateNoteState.content,
      });

      if (response) {
        setUpdateNoteState({
          id: "",
          content: "",
          isShowUpdate: false,
        });
        if (tooltipSelected) {
          const updatedData = tooltipSelected.data.map((memo) =>
            memo.id === updateNoteState.id
              ? {
                  ...memo,
                  content: updateNoteState.content,
                  time: tooltipSelected.time,
                }
              : memo
          );
          setTooltipSelected({
            ...tooltipSelected,
            data: updatedData,
          });

          toast.push(
            <Notification
                // title={t("success")}
                type={"success"}
            >
              {t("callHistoryDetail.memo.updateSuccess")}
            </Notification>
          );
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReply = (username: string) => {
    setNoteText(`@${username} `);
    if (noteInputRef.current) {
      noteInputRef.current.focus();
    }
  };
  
  return (
    <Popover open={tooltipVisible} onOpenChange={setTooltipVisible}>
      <PopoverTrigger asChild>
        <div
          style={{
            position: "absolute",
            top: tooltipPosition.y,
            left: `calc((100% - 112px) * ${tooltipPosition.x} + 112px)`,
            width: 0,
            height: 0,
          }}
        />
      </PopoverTrigger>
      <PopoverContent className="bg-[#f8f9fa] max-h-80 w-[332px] pt-0 overflow-y-auto !z-10 custom-scrollbar">
        <div className="flex items-center justify-between h-[44px]">
          <span className="text-black font-semibold text-[14px]">
            {formatToMinute(duration) > 60
              ? convertSecond(tooltipSelected.time)
              : convertSecond(tooltipSelected.time, "mm:ss")}
          </span>
          <button onClick={() => setTooltipVisible(false)}>
            <X size={16} />
          </button>
        </div>
        <Separator className="-mx-4 w-auto" />
        {tooltipSelected.data.map((memo: TMemoList) => (
          <div className="w-full mt-3" key={memo.id}>
            <div className="flex gap-2 w-full">
              <div className="">
                <Avatar className="w-6 h-6">
                  <AvatarImage className="" alt="avatar" />
                  <AvatarFallback className="bg-gray-300 text-[14px]">
                    {memo?.createdBy?.firstName ? memo.createdBy?.firstName.charAt(0).toUpperCase() : "-"}
                  </AvatarFallback>
                </Avatar>
              </div>
              {updateNoteState.isShowUpdate &&
              updateNoteState.id === memo.id ? (
                <div className="flex flex-col gap-2 flex-grow">
                  <Input
                    id="note-update"
                    className="p-1 !text-xs !h-8 bg-white"
                    value={updateNoteState.content}
                    onChange={(e) => {
                      setUpdateNoteState({
                        ...updateNoteState,
                        content: e.target.value,
                      });
                    }}
                    onKeyDown={(e) => {
                      const newValue = e.currentTarget.value.trim();
                      if (e.key === "Enter" && !isUpdating && newValue) {
                        handleUpdateNote();
                      }
                    }}
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      className="w-12 h-8 text-sm"
                      onClick={() => {
                        setUpdateNoteState({
                          id: "",
                          content: "",
                          isShowUpdate: false,
                        });
                      }}
                    >
                      <span className="text-xs">{t("common.cancel")}</span>
                    </Button>
                    <Button
                      disabled={isUpdating || !updateNoteState.content.trim()}
                      variant="default"
                      className="w-16 h-8 text-sm bg-blue-primary"
                      onClick={handleUpdateNote}
                    >
                      <span className="text-xs">{t("common.update")}</span>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex-grow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <p className="text-sm font-semibold">
                        {memo.createdBy.firstName} {memo.createdBy.lastName}
                      </p>
                      <p className="text-[11px] text-gray-400">
                        {memo.updatedAt
                          ? formatDistanceToNow(new Date(memo.updatedAt), {
                              addSuffix: true,
                              locale: currentLocale,
                            })
                          : "N/A"}
                      </p>
                    </div>
                    {memo.createdBy.id === userData?.id && (
                      <div className="relative">
                        <SettingDropdown
                          noteData={memo}
                          currentUserId={userData?.id}
                          onDeleteNote={onDeleteNote}
                          onReply={handleReply}
                          onShowUpdateNote={handleShowUpdateNote}
                        >
                          <Button variant="ghost" className="w-7 h-7 p-1">
                            <Ellipsis className="w-4 h-4" />
                          </Button>
                        </SettingDropdown>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <span className="text-xs text-gray-700 break-all">
                      {memo.content}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <hr className="my-2" />
          </div>
        ))}
        {hasAddCommentPermission && (
          <div className="flex items-center gap-2 h-9">
            <div className="">
              <Avatar className="w-6 h-6">
                <AvatarImage className="" alt="avatar" />
                <AvatarFallback className="bg-gray-300 text-[14px]">
                  {(userData?.username || "-").charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
            <div className="flex items-center flex-grow gap-1">
              <Input
                ref={noteInputRef}
                value={noteText}
                className="flex-grow h-8 py-1 px-2 bg-white focus-visible:outline-none placeholder:text-xs placeholder:text-gray-500 text-xs"
                type="text"
                placeholder={t("callHistoryDetail.memo.dialog.placeholder")}
                onChange={(e) => setNoteText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && noteText.trim() && !isAddingMemo) {
                    handleSendNote();
                  }
                }}
              />
              <Button
                disabled={isAddingMemo || !noteText.trim()}
                className="h-full bg-blue-primary"
                variant="default"
                onClick={handleSendNote}
              >
                <span className="text-xs">
                  {t("callHistoryDetail.memo.dialog.saveNote")}
                </span>
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default NotePopover;
