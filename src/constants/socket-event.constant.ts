export const SOCKET_EVENT_TYPE = {
  EVENT: "event",
  SUPERVISOR: "supervisor",
  SEARCH: "search",
  WARNING: "warning",
  RAISE_HAND: "raise-hand",
  LOWER_HAND: "lower-hand",
  RESET_RAISE_HAND: "reset-raise-hand",
  RESET_ALERT: "reset-alert",
  TRIGGER_ALERT: 'trigger-alert',
  DISMISS_ALERT: 'dismiss-alert',
  CUSTOMER_EMOTION: 'customer-emotion',
  AI_CHECKLIST: "ai-checklist",
  AI_GUIDANCE: "ai-guidance",
  HOLD: "hold",
  EMOTION: "emotion-alert",
  MARK_DOCUMENT_READ: "mark-document-read",
  ASK_GEN_AI: "ask-gen-ai",
  AGENT_STATUS_CHANGE: "agent-status-change",
  PHONE_STATION_CHANGE: "phone-station-change",

  TRIGGER_POPUP: "trigger-popup",
  LIVE_CHAT: "live-chat",
  EMOTION_NEGATIVE_CUSTOMER: "emotion-negative-customer",
  EMOTION_LABEL_UPDATE: "emotion-label-update",
  MAX_DURATION_CALL: "max-duration-call",
  MAX_IDLE_TIME: "max-idle-time",
  MAX_HOLD_DURATION: "max-hold-duration",
  MAX_HOLD_DURATION_CALL: "max-hold-duration-call",
  MAX_HOLD_COUNT_CALL: "max-hold-count-call",
  KEYWORD_HIGHLIGHT: "keyword-highlight",
  HAVE_CALL_TRANSFER: 'have-call-transfer',
};

export const ALERT_POPUP_TYPE = {
  WARNING: 'warning',
  CAUTION: 'caution',
  ACTION_REQUIRED: 'action-required',
}

export const ALERT_POPUP_COLOR = {
  [ALERT_POPUP_TYPE.WARNING]: {
    bgClass: 'bg-red-600',
    bgOpacityClass: 'bg-red-500',
    borderClass: 'border-red-600',
    textClass: 'text-white',
  },
  [ALERT_POPUP_TYPE.CAUTION]: {
    bgClass: 'bg-yellow-500',
    bgOpacityClass: 'bg-yellow-400',
    borderClass: 'border-yellow-500',
    textClass: 'text-black',
  },
  [ALERT_POPUP_TYPE.ACTION_REQUIRED]: {
    bgClass: 'bg-green-500',
    bgOpacityClass: 'bg-green-400',
    borderClass: 'border-green-500',
    textClass: 'text-black',
  },
}