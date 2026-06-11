import { PhoneIncoming, PhoneOutgoing } from "lucide-react";
import { FaPhoneAlt } from "react-icons/fa";
import { ImPhoneHangUp } from "react-icons/im";
import { LuAlarmClockOff } from "react-icons/lu";
import { MdPhoneMissed } from "react-icons/md";

export const STATUS_CALL_ICON = {
  CALLIN: {
    color: "#EC974F",
    icon: PhoneIncoming,
  },
  CALLOUT: {
    color: "#305CAF",
    icon: PhoneOutgoing,
  },
  INCALL: {
    color: "#1465FF",
    icon: FaPhoneAlt,
  },
  OUTCALL: {
    color: "#71717A",
    icon: ImPhoneHangUp,
  },
  MISSEDCALL: {
    color: "#EF4444",
    icon: MdPhoneMissed,
  },
  HOLD: {
    color: "#C5402E",
    icon: LuAlarmClockOff
  }
};

export const getIconCallByStatus = (data: any) => {
  return STATUS_CALL_ICON[
    data.toUpperCase() as keyof typeof STATUS_CALL_ICON
  ];
}
