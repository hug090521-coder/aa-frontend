export type Tag = {
  id: string;
  name: string;
  color?: string;
  metadata?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TagOnCall = {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  tagId: string;
  callId: string;
  type: string;
  tag: Tag;
}

export type CreateTagInput = {
  name: string;
  color?: string;
}

export type AddTagToCallInput = {
  callId: string;
  tagId: string;
}

export type RemoveTagFromCallInput = {
  callId: string;
  tagId: string;
}
