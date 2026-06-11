import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/shadcn/card";
import { LuMessageCircle } from "react-icons/lu";
import { IoClose } from "react-icons/io5";
import { useState } from "react";
import CallAvatar from "./CallAvatar";
import { useChatStore } from "@/store/chatStore";
import { toggleWidget } from "react-chat-widget-react-18";
import { useTranslation } from "react-i18next";

type Props = {
  onOpen: (value: boolean) => void;
};

export function CardsChat({ onOpen }: Props) {
  const { t } = useTranslation();

  const [messages, setMessages] = useState<ChatItemProps[]>([
    {
      agentId: "1",
      role: "agent",
      lastMessage: "Hi, how can I help you today?",
      agentName: "John Doe",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:00",
      unread: false,
      callStatus: "incall",
    },
    {
      agentId: "2",
      role: "supervisor ",
      lastMessage: "Can you provide more details?",
      agentName: "Jane Smith",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:05",
      unread: true,
      callStatus: "outcall",
    },
    {
      agentId: "3",
      role: "supervisor",
      lastMessage: "I will check that for you.",
      agentName: "Alice Johnson",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:10",
      unread: false,
      callStatus: "incall",
    },
    {
      agentId: "4",
      role: "supervisor",
      lastMessage: "Please hold on a moment.",
      agentName: "Bob Brown",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:15",
      unread: true,
      callStatus: "incall",
    },
    {
      agentId: "5",
      role: "agent",
      lastMessage: "Thank you for your patience.",
      agentName: "Charlie Davis",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:20",
      unread: false,
      callStatus: "incall",
    },
    {
      agentId: "6",
      role: "agent",
      lastMessage: "Is there anything else I can help with?",
      agentName: "Diana Evans",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:25",
      unread: true,
      callStatus: "outcall",
    },
    {
      agentId: "7",
      role: "agent",
      lastMessage: "I will get back to you shortly.",
      agentName: "Eve Foster",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:30",
      unread: true,
      callStatus: "incall",
    },
    {
      agentId: "8",
      role: "supervisor",
      lastMessage: "Can you please confirm your details?",
      agentName: "Frank Green",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:35",
      unread: true,
      callStatus: "incall",
    },
    {
      agentId: "9",
      role: "agent",
      lastMessage: "I have updated your information.",
      agentName: "Grace Harris",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:40",
      unread: false,
      callStatus: "incall",
    },
    {
      agentId: "10",
      role: "agent",
      lastMessage: "Thank you for contacting us.",
      agentName: "Henry Irving",
      avatarUrl: "https://github.com/shadcn.png",
      time: "10:45",
      unread: true,
      callStatus: "outcall",
    },
  ]);

  return (
    <>
      <Card className="h-full">
        <CardHeader className="!p-0">
          <div className="h-[52px] border-b py-[19px] px-[14px] flex items-center justify-between">
            <div className="flex items-center gap-[6px]">
              <LuMessageCircle className="w-4 h-4" />
              <p className="font-semibold text-dark-text-primary">{t("seatingManagement.messageTitle")}</p>
            </div>
            <button
              className="rounded-full w-7 h-7 center transition-all hover:bg-gray-200"
              onClick={() => onOpen(false)}
            >
              <IoClose className="w-6 h-6" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="h-[calc(100%-52px)] !px-0 !pb-0">
          <div className="h-full overflow-auto custom-scrollbar">
            <div className="py-2">
              {messages.map((message, index) => (
                <ChatItem key={index} {...message} />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </>
  );
}

type ChatItemProps = {
  agentId: string;
  avatarUrl: string;
  agentName: string;
  lastMessage: string;
  time: string;
  unread: boolean;
  callStatus: "incall" | "outcall" | "incoming";
  role: string;
};
function ChatItem({
  agentId,
  avatarUrl,
  agentName,
  lastMessage,
  time,
  unread = false,
  callStatus,
  role
}: ChatItemProps) {
  const handleOpenChatBox = (agentId: string, agentName: string, avatarUrl: string) => {
      const { setAgentInfo } = useChatStore.getState();
      setAgentInfo(agentId, agentName, avatarUrl);
      toggleWidget();
    }

  return (
    <div 
      className="flex items-center gap-3 px-3 py-3 hover:bg-gray-100 hover:cursor-pointer transition-all"
      onClick={() => handleOpenChatBox(agentId, agentName, avatarUrl)}
    >
        <CallAvatar
          avatarUrl={avatarUrl}
          fallback={agentName}
          status={callStatus}
        />
        <div className="space-y-1 flex-grow">
          <p className="font-semibold text-sm text-dark-text-primary">
            {agentName}
          </p>
          <div className="flex items-starts justify-between flex-nowrap gap-3">
            <div className="flex items-start gap-1 text-[13px] font-normal text-dark-text-secondary">
              {role !== "agent" ? "You: " : ""}
              <p className="limit-text-1-line">
                {lastMessage}
              </p>
            </div>
            <p className="text-[11px]">
              {time}
            </p>
          </div>
        </div>
    </div>
  );
}
