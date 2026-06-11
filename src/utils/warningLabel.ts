import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";

export const convertWarningLabelCode = (code: string): string => {
  switch (code) {
    case "RAISE_HAND":
      return SOCKET_EVENT_TYPE.RAISE_HAND;
    case "LIVE_CHAT":
      return SOCKET_EVENT_TYPE.LIVE_CHAT;
    case "KEYWORD_HIGHLIGHT":
      return SOCKET_EVENT_TYPE.KEYWORD_HIGHLIGHT;
    case "MAX_DURATION_CALL":
      return SOCKET_EVENT_TYPE.MAX_DURATION_CALL;
    case "MAX_HOLD_COUNT_CALL":
      return SOCKET_EVENT_TYPE.MAX_HOLD_COUNT_CALL;
    case "MAX_HOLD_DURATION":
      return SOCKET_EVENT_TYPE.MAX_HOLD_DURATION;
    case "MAX_HOLD_DURATION_CALL":
      return SOCKET_EVENT_TYPE.MAX_HOLD_DURATION_CALL;
    case "MAX_IDLE_TIME":
      return SOCKET_EVENT_TYPE.MAX_IDLE_TIME;
    case "EMOTION_NEGATIVE_CUSTOMER":
      return SOCKET_EVENT_TYPE.EMOTION_NEGATIVE_CUSTOMER;
    default:
      return '';
  }
}

export const getWarningLabelText = (warningLabelData: TAlertList, t: any) => {
    const { type, metadata } = warningLabelData;

    let text = "";

    switch (type) {
        case SOCKET_EVENT_TYPE.KEYWORD_HIGHLIGHT:
            text = t("alertList.description." + type + "." + metadata?.speaker)
            break;
    
        default:
            text = t("alertList.description." + type)
            break;
    }

    return text;
}
