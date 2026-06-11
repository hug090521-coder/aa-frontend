import { useTranslation } from "react-i18next";
import { useCallListByPageAndLimit } from "../service/callManagementService";
import { useMemo, useState } from "react";
import type {
  DataTableFilterField,
  DataTableRowAction,
} from "@/@types/data-table";
import { useDataTable } from "@/hooks/use-data-table";
import { getColumns } from "../ui/CallManagementTable/CallManagementTableColumns/CallManagementTableColumns";

const formattedOrderBy = (data?: any[]) => {
  if (!data || data.length === 0) return null;

  // Parse data type from JSON to object
  const parsedData = typeof data[0] === "string" ? JSON.parse(data[0]) : data;
  return parsedData.reduce(
    (acc: any, { id, desc }: { id: string; desc: boolean }) => {
      acc[id] = desc ? "DESC" : "ASC";
      return acc;
    },
    {}
  );
};

const countSentiments = (segments: any[]): CustomerEmotional => {
  return segments.reduce(
    (acc, segment) => {
      const label = segment.sentiment_label || segment.sentimentLabel;

      if (label === "neutral") {
        acc.neutral += 1;
      } else if (label === "negative") {
        acc.negative += 1;
      }

      return acc;
    },
    { neutral: 0, negative: 0 }
  );
};

const callDataMapping = (data: any[]): CallResponse[] => {
  return data.map((item) => ({
    ucid: item.id,
    time: item.start,
    agentName: item.agent?.username,
    direction: item.type,
    group: item.agent?.group?.name,
    duration: item.start || 0,
    phoneNumber: item.phone,
    customerEmotion: countSentiments(item.segments),
    emotionalTrends: item?.emotionalTrends,
  }));
};

export const useCallManagementTable = (
  specialTracking: boolean,
  groupId?: string
) => {
  const { t } = useTranslation();
  const queryParams = new URLSearchParams(location.search);

  const getQueryValue = (key: string, defaultValue: string = "") =>
    queryParams.get(key) ?? defaultValue;
  const getQueryNumber = (key: string, defaultValue: number) =>
    parseInt(getQueryValue(key, String(defaultValue)), 10);

  const agentName = getQueryValue("agentName");
  const activePage = getQueryNumber("page", 1);
  const limit = getQueryNumber("limit", 10);
  const sort = formattedOrderBy(queryParams.getAll("sort"));

  const {
    data: callListResponse,
    isLoading,
    isRefetching,
    refetch,
  } = useCallListByPageAndLimit(
    agentName,
    activePage,
    limit,
    specialTracking,
    sort,
    groupId
  );
  const { results = [], totalPage = 0 } = callListResponse ?? {};

  const fetchedCallList = useMemo(() => callDataMapping(results), [results]);

  const [rowAction, setRowAction] = useState<DataTableRowAction<any> | null>(
    null
  );

  const headersLocales = useMemo(
    () => ({
      time: t("agentManagement.callListTable.columnHeader.time"),
      ucid: t("agentManagement.callListTable.columnHeader.ucid"),
      agentName: t("agentManagement.callListTable.columnHeader.agentName"),
      group: t("agentManagement.callListTable.columnHeader.group"),
      direction: t("agentManagement.callListTable.columnHeader.direction"),
      duration: t("agentManagement.callListTable.columnHeader.duration"),
      phoneNumber: t("agentManagement.callListTable.columnHeader.phoneNumber"),
      customerEmotion: t(
        "agentManagement.callListTable.columnHeader.customerEmotion"
      ),
      emotionalTrends: t(
        "agentManagement.callListTable.columnHeader.emotionalTrends"
      ),
      message: t("agentManagement.callListTable.columnHeader.message"),
      action: t("agentManagement.callListTable.columnHeader.action"),
    }),
    [t]
  );

  const columns = useMemo(
    () => getColumns({ headersLocales }),
    [setRowAction, t]
  );

  const filterFields: DataTableFilterField<any>[] = [];

  const { table } = useDataTable({
    data: fetchedCallList,
    columns,
    pageCount: totalPage,
    filterFields,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      columnPinning: { right: ["message", "action"] },
    },
    getRowId: (originalRow) => originalRow.id,
    shallow: false,
    clearOnDefault: true,
  });

  return {
    table,
    filterFields,
    rowAction,
    setRowAction,
    isLoading: false,
    refetch
  };
};
