// Visualize config
export const VISUALIZE_BAR_HEIGHT = 8;
export const VISUALIZE_BAR_GAP = 25;
export const VISUALIZE_BAR_RADIUS = 4;   //px

export const VISUALIZE_COLOR = {
  agent: "#1465FF",
  customer: "#16A34A",
  silence: "#71717A",
  cross_talk_times: "#ff7d00",
  hold_times: "#ffecd1",
  negative: "#e74c3c",
};

export const VISUALIZE_CONFIG = [
  {
    title: "callHistoryDetail.agent",
    config: "agent",
    color: VISUALIZE_COLOR.agent,
  },
  {
    title: "callHistoryDetail.silence",
    config: "silenceTimes",
    color: VISUALIZE_COLOR.silence,
    subData: [
      // {
      //   title: "Cross talk",
      //   config: "cross_talk_times",
      //   color: VISUALIZE_COLOR.cross_talk_times,
      // },
      // {
      //   title: "Hold",
      //   config: "hold_times",
      //   color: VISUALIZE_COLOR.hold_times,
      // },
      // {
      //   title: "Silence",
      //   config: "silence_times",
      //   color: VISUALIZE_COLOR.silence,
      // },
    ],
  },
  {
    title: "callHistoryDetail.customer",
    config: "customer",
    color: VISUALIZE_COLOR.customer,
  },
];
