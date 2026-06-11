export type TMemoList = {
  id: string;
  callId: string;
  content: string;
  time: number;
  createdAt: string;
  updatedAt: string;
  createdBy: User
}

export type CreateMemo = {
    callId: string;
    content: string;
    time: number;
    createdById: string;
}

export type UpdateMemo = {
    id: string;
    content: string;
}

export type TNoteListFilted = {
  time: number;
  data: TMemoList[];
  channel: "agent" | "customer" | "silence";
}
