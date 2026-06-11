type TBranchData = {
  branch: string;
  usersByExtension: User[];
};

interface IAgentInGroupManagement extends User {
  role: "leader" | "member";
}

interface IAgentInBranch extends IAgentInGroupManagement {
  branch: string;
}

type TCurrentCallStatus = {
  warningLabel: TWarningLabel[];
  bannedKeywords: string[];
  agentId: string;
  callId: string;
  mainCallId?: string;
  callNumber?: string;
  state: "in-call" | "end-call";
  hold: {
    status: "hold" | "unhold";
    duration: number;
    times: any[];
  };
  customerEmotion?: CustomerEmotion;
  direction?: TDirectionCall;
  startTime?: number;
  lastCallTime?: number;
  extension?: string;
};

type TLastestConversation = {
  channel: string;
  text: string;
};

type TUserGroupResponse = {
  userOnGroupByUser: UserGroup[];
};

type TWord = {
  index: number;
  word: string;
  start: number;
  end: number;
  conf: number;
};

type TMetadata = {
  index: number;
  start: number;
  end: number;
  transcript: string;
  transcript_norm: string;
  words: TWord[];
  sentiment_label: string;
  sentiment_score: number;
  final: boolean;
  conf_avg: number;
  channel_id: string;
};

type TSegment = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  callId: string;
  channel: string;
  index: number;
  start: number;
  end: number;
  transcript: string;
  transcriptNorm: string;
  sentimentLabel: string;
  sentimentScore: number;
  emotionLabel: string;
  emotionScore: number;
  conf: number;
  metadata: TMetadata;
  topics: Topic[];
  segmentsOnTopics: TSegmentOnTopic[];
  aiGuidanceTagOnSegment: TAIGuidanceTagOnSegment[];
};

type TSegmentOnTopic = {
  segmentId: string
  topicId: string
  createdAt: Date;
  segmentCreatedAt?: Date;
  textSearch?: string
  tag?: string
  documentFAQ?: DocumentFAQ[]
}

type TAIGuidanceTagOnSegment = {
  id: string;
  createdAt: Date;
  type: string;
  name: string;
  description: string;
  segmentId: string;
  properties: Record<string, any>;
}

type TAskGenAI = {
  id: string;
  createdAt: number;
  question: string;
  answer: string;
  callId?: string;
  askedById: string;
  metadata?: any;
}

type SummaryHistory = {
  id: string
  createdAt: Date
  action: string
  callId: string
  summaryTemplateId: string
  summaryTemplate: SummaryTemplate
  actorId: string
  actor: User
  oldSummary?: string
  newSummary?: string
}

type Summary = {
  id: string
  createdAt: Date
  updatedAt: Date
  callId: string
  summaryTemplateId: string
  summary: string
  metadata?: any
  summaryTemplate?: SummaryTemplate
}

type TCall = {
  id: string;
  start: number;
  end: number;
  segments: TSegment[];
  status: "in-call" | "end-call";
  duration: number;
  phone: string;
  type: TDirectionCall;
  callType?: string
  agentId: string;
  agent: TAgent;
  workingId: string;
  warningLabel: TWarningLabel[];
  aiChecklistOnCall?: AIChecklistOnCall[];
  askGenAIs: TAskGenAI[];
  holdStatus: "hold" | "unhold";
  holdDuration: number;
  holdTimes: any[];
  bannedKeywords?: string[];
  raiseHand?: TRaiseHand;
  bannedKeywords?: string[];
  customerEmotion?: CustomerEmotion;
  summaryHistory?: SummaryHistory[];
  summaries?: Summary[];
  transferCall?: TCall[];
  mainCallId?: string;
  summary?: string;
  createdAt: number;
};

type TAgent = {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string;
  status: string;
  roleIds: string[];
  groupIds: string[];
  specialTracking: boolean;
};

type TAlertState = {
  callId: string;
  agentId: string;
  agentName: string;
  agentAvatarUrl: string;
  isRaisingHand: boolean;
  isWarning: boolean;
  read: boolean;
  time: string;
};

type TWarningLabel = {
  id: string;
  name: string;
  description: string;
  type: string;
  active: boolean;
  createdAt: number;
  updatedAt: number;
};

type TUpdateSpecialTracking = {
  id: string;
  specialTracking?: boolean;
};

type TDirectionCall = "Callin" | "Callout";

type EmotionStatus = "neutral" | "negative";

type CustomerEmotion = {
  status: EmotionStatus;
  trend?: "up" | "down";
}
