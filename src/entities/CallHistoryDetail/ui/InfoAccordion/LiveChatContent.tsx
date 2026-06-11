import { useEffect, useMemo, useRef, useState } from "react";
import { useConversationHistory } from "../../service/chatService";
import type { TChatMessage } from "../../types/chat.type";
import { formatMilliSeconds } from "@/utils/formatTime";
import { cn } from "@/lib/utils";
import { useTranslation } from "react-i18next";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";

type Props = {
  agentIds: string[];
  start: Date;
  end: Date;
};

type ChatListProps = {
  sender: "CM" | "SV";
  name: string;
  message: string;
  time: number;
};
function ChatMessage({ sender, name, message, time }: ChatListProps) {
  return (
    <div className="space-y-[2px]">
      <div className="flex items-center gap-1">
        <p
          className={cn(
            "text-[13px] font-medium",
            sender === "CM" ? "text-dark-text-primary" : "text-blue-primary"
          )}
        >
          {name}
        </p>
        <p className="text-dark-text-secondary text-[11px] font-normal">
          {formatMilliSeconds(time)}
        </p>
      </div>
      <span className="text-dark-text-primary text-[13px] font-normal">
        {message}
      </span>
    </div>
  );
}

function LiveChatContent({ agentIds, start, end }: Props) {
  const { t } = useTranslation();
  const { data: chatMessageList = [] } = useConversationHistory(
    agentIds,
    start,
    end,
    "asc"
  );
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [selectedReceiverId, setSelectedReceiverId] = useState("all");

  const grouped = useMemo(() => {
    const receiverMap = new Map<
      string,
      { receiver: TChatMessage["receiver"]; messages: TChatMessage[] }
    >();

    for (const msg of chatMessageList) {
      const receiverId = msg.receiver?.id;
      if (!receiverId) continue;

      if (!receiverMap.has(receiverId)) {
        receiverMap.set(receiverId, { receiver: msg.receiver, messages: [] });
      }
      receiverMap.get(receiverId)!.messages.push(msg);
    }

    return Array.from(receiverMap.entries());
  }, [chatMessageList]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const container = scrollContainerRef.current;
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 50);

    return () => clearTimeout(timeout);
  }, [selectedReceiverId, chatMessageList]);

  const renderMessages = () => {
    if (selectedReceiverId === "all") {
      return chatMessageList.map((msg) => {
        if (msg.type === "system-notification") {
          return <></>;
        }

        return (
          <ChatMessage
            key={msg.id}
            sender={agentIds.includes(msg.senderId) ? "CM" : "SV"}
            time={msg.timestamp}
            message={msg.text}
            name={`${msg.sender.firstName} ${msg.sender.lastName}`}
          />
        );
      });
    }

    const group = grouped.find(
      ([receiverId]) => receiverId === selectedReceiverId
    )?.[1];
    return group?.messages.map((msg) => (
      <ChatMessage
        key={msg.id}
        sender={agentIds.includes(msg.senderId) ? "CM" : "SV"}
        time={msg.timestamp}
        message={msg.text}
        name={`${msg.sender.firstName} ${msg.sender.lastName}`}
      />
    ));
  };

  return (
    <div className="flex flex-col w-full gap-1">
      {grouped.length > 0 ? (
        <>
          {/* Select instead of Tabs */}
          <Select
            value={selectedReceiverId}
            onValueChange={setSelectedReceiverId}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Select receiver" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("common.all")}</SelectItem>
              {grouped.map(([receiverId, group]) => (
                <SelectItem key={receiverId} value={receiverId}>
                  {group.receiver.firstName} {group.receiver.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Message List */}
          <div
            ref={scrollContainerRef}
            className="pl-3 pb-2 mt-2 border rounded-md max-h-60 overflow-y-auto space-y-3"
          >
            {renderMessages()}
          </div>
        </>
      ) : (
        <div className="w-full">
          <p className="text-dark-text-secondary text-sm">
            {t("common.noData")}
          </p>
        </div>
      )}
    </div>
  );
}

export default LiveChatContent;
