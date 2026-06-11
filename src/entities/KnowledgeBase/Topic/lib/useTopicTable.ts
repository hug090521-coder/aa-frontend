import { useDataTable } from "@/hooks/use-data-table";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getColumns } from "../ui/TopicTableColumns";
import type {
  DataTableFilterField,
  DataTableRowAction,
} from "@/@types/data-table";
import type { Topic } from "../types";
import { useTopicsByPageAndLimit } from "../service/topicService";
import useTranslation from "@/utils/hooks/useTranslation";
import { getQueryArray, getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryNumberArray, getQueryValue, getSortParams } from "@/utils/getQueryParamTable";
import { useNavigate } from "react-router-dom";


export const useTopicTable = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const queryParams = new URLSearchParams(location.search);

  const title = getQueryValue(queryParams, "title");
  const activePage = getQueryNumber(queryParams, "page", 1);
  const limit = getQueryNumber(queryParams, "limit", 10);
  const from = getQueryDateFrom(queryParams);
  const to = getQueryDateTo(queryParams);
  const tags = getQueryArray(queryParams, "tag").length ? getQueryArray(queryParams, "tag") : null;
  const priorities = getQueryNumberArray(queryParams, "priority").length
    ? getQueryNumberArray(queryParams, "priority")
    : null;
  // const sort = formattedOrderBy(queryParams.getAll("sort"));
  const orderBy = getSortParams(queryParams);


  const {
    data: topics,
    isLoading,
    isRefetching,
    isError,
    isFetching,
  } = useTopicsByPageAndLimit(
    title,
    activePage,
    limit,
    from,
    to,
    tags,
    priorities,
    orderBy
  );

  const fetchedTopics = useMemo(() => topics?.results ?? [], [topics?.results]);

  const [rowAction, setRowAction] = useState<DataTableRowAction<Topic> | null>(
    null
  );

  const headersLocales = useMemo(
    () => ({
      id: t("knowledgeBase.topicTable.columnHeader.id"),
      tag: t("knowledgeBase.topicTable.columnHeader.tag"),
      type: t("knowledgeBase.topicTable.columnHeader.type"),
      title: t("knowledgeBase.topicTable.columnHeader.title"),
      createdAt: t("knowledgeBase.topicTable.columnHeader.createdAt"),
      priority: t("knowledgeBase.topicTable.columnHeader.priority"),
      actions: t("knowledgeBase.topicTable.columnHeader.actions"),
      btnView: t("knowledgeBase.topicTable.columnHeader.btnView"),
      btnEdit: t("knowledgeBase.topicTable.columnHeader.btnEdit"),
      btnDelete: t("knowledgeBase.topicTable.columnHeader.btnDelete"),
    }),
    [t]
  );

  const columns = useMemo(
    () => getColumns({ setRowAction, headersLocales }),
    [setRowAction, t]
  );

  const optionTags = [
    { label: t("common.tag.accident"), value: "accident" },
    { label: t("common.tag.payment"), value: "payment" },
    { label: t("common.tag.stop"), value: "stop" },
    { label: t("common.tag.open"), value: "open" },
  ];
  const optionPriorities = [
    { label: t("knowledgeBase.topicTable.optionPriorities.1"), value: "1" },
    { label: t("knowledgeBase.topicTable.optionPriorities.2"), value: "2" },
    { label: t("knowledgeBase.topicTable.optionPriorities.3"), value: "3" },
  ];

  const filterFields: DataTableFilterField<Topic>[] = [
    {
      id: "title",
      label: "Title",
      placeholder: t("user.search"),
    },
    // {
    //   id: "tag",
    //   label: t("knowledgeBase.topicTable.filter.tag"),
    //   options: optionTags,
    // },
    {
      id: "priority",
      label: t("knowledgeBase.topicTable.filter.priority"),
      options: optionPriorities,
    },
  ];

  const sortingCallback = useCallback(
    (val: any) => {
      const sortColumns: any[] = val();
      if (sortColumns) {
        const sortItem = sortColumns[0];
        const direction = sortItem?.desc ? "desc" : "asc";
        const field = sortItem?.id;
        if (!field) return;

        const queryParams = new URLSearchParams(location.search);
        queryParams.set("sortField", field);
        queryParams.set("sortDirection", direction);

        navigate(`${location.pathname}?${queryParams.toString()}`);
      }
    },
    [navigate]
  );


  const { table } = useDataTable({
    data: fetchedTopics,
    columns,
    pageCount: topics?.totalPage || 10,
    filterFields,
    initialState: {
      sorting: [{ id: "createdAt", desc: true }],
      // columnPinning: { right: ["actions"] },
    },
    getRowId: (originalRow) => originalRow.id,
    shallow: false,
    clearOnDefault: true,
    rowCount: topics?.totalItem,
    sortingCallback
  });

  useEffect(() => {
    if (title || from || to || priorities) {
      table.getColumn("page")?.setFilterValue(1);   // reset page
    }
  }, [title, from, to, priorities])


  return {
    table,
    filterFields,
    rowAction,
    setRowAction,
    isLoading: isLoading,
    totalItem: topics?.totalItem
  };
};
