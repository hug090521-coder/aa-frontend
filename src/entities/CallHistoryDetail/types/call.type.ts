import { type Call } from "@/entities/Call/types";

export type CallResponse = {
  call: Call;
};

export type Sentence = {
  id: string;
  asr_score: number;
  emotion_label: string;
  emotion_score: number;
  start: number;
  end: number;
  label: number;
  norm_transcript: string;
  pii: string;
  sentiment_label: string;
  sentiment_score: number;
}

export type SpeechInfo = {
  agent: TimeFrame[];
  customer: TimeFrame[];
  hold_times: TimeFrame[];
  silence_times: TimeFrame[];
  cross_talk_times: TimeFrame[];
};

export type TimeFrame = {
  start: number;
  end: number;
}

export type ShowFieldVisualize = {
  cross_talk_times: boolean;
  hold_times: boolean;
  silence_times: boolean;
}

export type SpeechFrame = {
  start: number;
  end: number;
  isNegative?: boolean;
}
