import { PermissionCode } from "@/@types/users";
import { SENTIMENT_LABEL } from "@/components/cm-working/transcriptions/types";
import { SOCKET_EVENT_TYPE } from "@/constants/socket-event.constant";
import { castArray } from "lodash";

export const checkUserPermissions = (
  userPermissions: PermissionCode[],
  checkedPermissions: PermissionCode[] | PermissionCode,
) => {
  return userPermissions.some((permission) => {
    if (permission === PermissionCode.ALL) return true;
    return castArray(checkedPermissions).find((p) => p === permission);
  });
};

export const removeHtmlFromText = (text: string) => {
  return text
    .replace(/<[^>]*>/g, '')     // Loại bỏ tất cả tag HTML
    .replace(/&nbsp;/g, ' ')     // Thay &nbsp; bằng khoảng trắng
    .replace(/\s+/g, ' ')        // Tùy chọn: gộp khoảng trắng dư
    .trim();                     // Xóa khoảng trắng đầu/cuối
}

export const onCopyText = (text: string, toast: any, t: any) => {
  navigator.clipboard.writeText(text).then(() => {
    toast({
      // title: t("common.copySuccessTitle"),
      description: t("common.copySuccessMessage"),
      duration: 3000,
    });
  }).catch(() => {
    toast({
      title: t("common.copyErrorTitle"),
      description: t("common.pleaseTryAgain"),
      variant: "destructive",
    });
  });
}

export const mergeSegmentAndEmotionLabel = (
  sentimentlabel?: string,
  emotionlabel?: string
) => {

  if (!sentimentlabel || !emotionlabel) {
    return '';
  }

  let label = '';
  switch (sentimentlabel) {
    case SENTIMENT_LABEL.NEGATIVE: {
      if ([SENTIMENT_LABEL.NEGATIVE, SENTIMENT_LABEL.NEUTRAL].includes(emotionlabel)) {
        label = SENTIMENT_LABEL.NEGATIVE;
      }
      break;
    }
    case SENTIMENT_LABEL.NEUTRAL: {
      if (emotionlabel === SENTIMENT_LABEL.NEGATIVE) {
        label = SENTIMENT_LABEL.NEGATIVE;
      } else if (emotionlabel === SENTIMENT_LABEL.NEUTRAL) {
        label = SENTIMENT_LABEL.NEUTRAL;
      }
      break;
    }
    case SENTIMENT_LABEL.POSITIVE: {
      if (emotionlabel === SENTIMENT_LABEL.NEGATIVE) {
        label = SENTIMENT_LABEL.NEGATIVE;
      } else if (emotionlabel === SENTIMENT_LABEL.NEUTRAL) {
        label = SENTIMENT_LABEL.POSITIVE;
      }
      break;
    }
    default:
      break;
  }
  return label;
} 
