import { Button } from "@/components/shadcn/button";
import { IoInformationCircleOutline, IoChevronDownSharp, IoChevronUpSharp } from "react-icons/io5";
import { FiPhone, FiCopy, FiMinusSquare, FiClock } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import CustomTooltip from "../template/CustomTooltip";
import truncate from "lodash/truncate";
import { formatDatetimeAndHour } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { onCopyText } from "@/utils/util";

export interface CallInfoProps {
  showCallDetails: boolean;
  onToggleShowCallDetails: () => void;
  call: TCall | undefined;
}

export function formatDate(date: Date): string {
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0"); // Month is 0-indexed
  const year = date.getFullYear();

  return `${year}/${month}/${day} ${hours}:${minutes}`;
}

const CallInfo = ({
  showCallDetails,
  onToggleShowCallDetails,
  call,
}: CallInfoProps) => {
  const { t } = useTranslation();
  const { toast } = useToast();

  return (
    <div className="bg-[#FFFFFF] w-full h-fit p-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <IoInformationCircleOutline className="text-dark-text-primary w-5 h-5" />
          <p className="text-dark-text-primary font-medium text-base">
            {t("cmWorking.callDetailsModal.title")}
          </p>
        </div>
        <Button
          variant={"ghost"}
          size={"icon"}
          onClick={onToggleShowCallDetails}
          className="text-blue-primary pr-0 text-xs hover:underline focus:outline-none"
        >
          {showCallDetails ? (
            <IoChevronUpSharp />
          ) : (
            <IoChevronDownSharp />
          )}
        </Button>
      </div>
      {showCallDetails ? (
        <div className="pl-2 mt-2 space-y-1">
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center">
              <FiPhone />
              <p>{t("cmWorking.callDetailsModal.phoneNumber")}</p>
            </div>
            <div className="flex gap-2 items-center">
              <p className="text-[#18181B] text-sm">
                {call?.phone}
              </p>
              <CustomTooltip title={t("common.copy")}>
                <Button
                  disabled={!call?.phone}
                  variant={"ghost"}
                  size={"icon"}
                  onClick={() => onCopyText(call?.phone || "", toast, t)}
                >
                  <FiCopy className="text-dark-text-primary" />
                </Button>
              </CustomTooltip>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <div className="flex gap-2 items-center">
              <FiMinusSquare />
              <p>{t("cmWorking.callDetailsModal.callId")}</p>
            </div>
            <div className="flex gap-2 items-center">
              <p className="text-[#18181B] text-sm">{truncate(call?.mainCallId || call?.id || "", {
                length: 20,
                omission: "...",
              })}</p>
              <CustomTooltip title={t("common.copy")}>
                <Button
                  disabled={!(call?.mainCallId || call?.id)}
                  variant={"ghost"}
                  size={"icon"}
                  onClick={() => onCopyText(call?.mainCallId || call?.id || '', toast, t)}
                >
                  <FiCopy className="text-dark-text-primary" />
                </Button>
              </CustomTooltip>
            </div>
          </div>
          <div className="flex justify-between items-center h-9 pr-2">
            <div className="flex gap-2 items-center">
              <FiClock />
              <p>{t("cmWorking.callDetailsModal.startTime")}</p>
            </div>
            <p className="text-[#18181B] text-sm">
              {formatDatetimeAndHour(call?.start ? new Date(call.start) : undefined)}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default CallInfo;
