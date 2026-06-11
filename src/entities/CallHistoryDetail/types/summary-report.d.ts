type TNodeError = {
  nodeName: string,
  error: boolean,
  type: string;
  rawGroundTruth: string,
  newGroundTruth: string,
}

type TSummaryReport = {
  id: string;
  callId: string;
  authorId: string;
  templateId: string;
  createdAt: string;
  updatedAt: string;
  nodeErrors: TNodeError[];
};

type TCreateSummaryReportInput = {
  summaryId: string;
  callId: string;
  templateId: string;
  newContent: string;
  nodeErrors: string;
};
