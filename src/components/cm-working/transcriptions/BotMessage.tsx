import { formatDate } from "@/components/cm-working/CallInfo";
import { Card } from "@/components/ui";
import { RiRobot2Fill } from "react-icons/ri";
import { useTranslation } from "react-i18next";

export interface BotMessageProps {
  message: string;
}

function BotMessage({ message }: BotMessageProps) {
  const date = formatDate(new Date());
  const {t} = useTranslation();
  const cardHeader = (
    <div className="flex justify-between items-center gap-4">
      <div className="flex items-center gap-2">
        <RiRobot2Fill className="text-[#64748B]" />
        <p className="text-dark-text-primary font-semibold flex items-center">
          {t("cmWorking.botMessage.title")}
        </p>
      </div>
      <p className="font-normal text-xs text-[#64748B]">{date}</p>
    </div>
  );
  return (
    <div className="grid justify-items-start mb-2">
      <Card
        header={{
          content: cardHeader,
        }}
        className="max-w-3/4"
      >
        <p className="text-[#1465FF] text-sm">{message}</p>
      </Card>
    </div>
  );
}

export default BotMessage;
