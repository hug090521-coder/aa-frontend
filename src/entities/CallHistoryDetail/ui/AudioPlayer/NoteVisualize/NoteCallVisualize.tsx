import { memo, useState } from "react";

import type { TNoteListFilted } from "@/entities/CallHistoryDetail/types/memo.type";
import NotePopover from "./NotePopover";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/shadcn/avatar";
import {
  useCreateMemo,
  useDeleteMemo,
} from "@/entities/CallHistoryDetail/service/memoService";
import { useCurrentUser } from "@/entities/User/service/userService";
import { getAvatarFallback } from "@/utils/avatar";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import { Notification, toast } from "@/components/ui";

interface NoteCallVisualizeProps {
  callId: string;
  duration: number;
  memoData: TNoteListFilted[];
}

function NoteCallVisualize({
  callId,
  memoData,
  duration,
}: NoteCallVisualizeProps) {
  const { t } = useTranslation()
  const { data: userData } = useCurrentUser();
  const [tooltipSelected, setTooltipSelected] =
    useState<TNoteListFilted | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState<{
    x: number;
    y: number;
  } | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState<boolean>(false);
  const [noteText, setNoteText] = useState("");
  const [isAdding, setIsAdding] = useState<boolean>(false)

  const { mutateAsync: mutateAsyncCreateMemo } = useCreateMemo();
  const { mutateAsync: mutateAsyncDeleteMemo } = useDeleteMemo();

  const renderNote = () => {
    if (!memoData) return null;

    return memoData.map((memo) => {
      const posXPercent = memo.time / duration;
      const userData = memo.data[0];

      const posYPercentMap = {
        agent: 12,
        customer: 88,
        silence: 50,
      } as const;

      const posYPercent = posYPercentMap[memo.channel];

      const commonStyle = {
        left: `calc(100% * ${posXPercent})`,
        top: `${posYPercent}%`,
        transform: "translate(-50%, -50%)",
      };

      return (
        <button
          className="absolute z-[2]"
          key={memo.time}
          style={commonStyle}
          onClick={() => handleShowTooltip(memo, posXPercent, posYPercent + 20)}
        >
            <Avatar className="h-[25px] w-[25px]">
              <AvatarImage src={userData.createdBy.avatarUrl || ""} />
              <AvatarFallback className={cn("bg-gray-200 border-[2px] text-sm font-medium hover:border-blue-primary transition-all")}>
                {userData.createdBy
                  ? getAvatarFallback(userData.createdBy.firstName)
                  : ""}
              </AvatarFallback>
            </Avatar>
        </button>
      );
    });
  };

  const handleShowTooltip = (
    memo: TNoteListFilted,
    posX: number,
    posY: number
  ) => {
    setTooltipSelected(memo);
    setTooltipVisible(true);
    setTooltipPosition({ x: posX, y: posY });
  };

  const handleSendNote = async () => {
    try {
      setIsAdding(true)

      if (noteText.trim() && tooltipSelected) {
        const response = await mutateAsyncCreateMemo({
          callId: callId,
          time: tooltipSelected.time,
          content: noteText,
          createdById: userData?.id || "",
        });
  
        if (response) {
          if (tooltipSelected) {
            setTooltipSelected((prev) =>
              prev
                ? {
                    ...prev,
                    time: tooltipSelected.time,
                    data: [...tooltipSelected.data, response],
                  }
                : prev
            );
          }
  
          setNoteText("");

          toast.push(
            <Notification
                // title={t("success")}
                type={"success"}
            >
              {t("callHistoryDetail.memo.addSuccess")}
            </Notification>
          );
        }
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsAdding(false)
    }
  };

  const handleDeleteNote = async (id: string) => {
    const response = await mutateAsyncDeleteMemo(id);
    if (response) {
      if (tooltipSelected) {
        const updatedData = tooltipSelected.data.filter(
          (memo) => memo.id !== response.id
        );
        if (updatedData.length === 0) {
          setTooltipVisible(false);
        }

        setTooltipSelected({
          ...tooltipSelected,
          data: updatedData,
        });
      }

      toast.push(
        <Notification
            // title={t("success")}
            type={"success"}
        >
          {t("callHistoryDetail.memo.deleteSuccess")}
        </Notification>
      );
    }
  };

  return (
    <>
      {renderNote()}
      {tooltipSelected && tooltipPosition && tooltipVisible && (
        <NotePopover
          isAddingMemo={isAdding}
          tooltipSelected={tooltipSelected}
          tooltipPosition={tooltipPosition}
          tooltipVisible={tooltipVisible}
          noteText={noteText}
          setTooltipSelected={(data) =>
            setTooltipSelected(data as TNoteListFilted)
          }
          setTooltipVisible={setTooltipVisible}
          setNoteText={setNoteText}
          handleSendNote={handleSendNote}
          onDeleteNote={(noteId: string) => handleDeleteNote(noteId)}
          duration={duration}
        />
      )}
    </>
  );
}

export default memo(NoteCallVisualize);
