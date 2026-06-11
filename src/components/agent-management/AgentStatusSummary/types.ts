import type { User } from "@/@types/users";

export type TAgentStatusSummaryData = {
  total: User[];
  Callin: number;
  Callout: number;
};
