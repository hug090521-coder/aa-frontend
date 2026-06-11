type CallResponse = {
  ucid: string;
  time: number;
  agentName: string;
  group: string;
  direction: "inbound" | "outbound";
  duration: number;
  phoneNumber: string;
  customerEmotion: CustomerEmotional;
  emotionalTrends: "negative" | "positive";
};

type CustomerEmotional = {
  negative: number;
  neutral: number;
};
