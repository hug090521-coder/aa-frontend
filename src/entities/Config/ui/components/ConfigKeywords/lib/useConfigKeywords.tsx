import { useDataTable } from "@/hooks/use-data-table";
import { useTranslation } from "react-i18next";
import { useCallback, useMemo, useState } from "react";

import {
  type DataTableRowAction,
  type DataTableFilterField,
} from "@/@types/data-table";
import { useConfigKeywordsByPageAndLimit } from "../services/configKeywordsService";
import { useNavigate } from "react-router-dom";
import { colorList } from "@/entities/Config/constants/keyword.constants";
import getConfigKeywordsColumns from "../ui/ConfigKeywordsTable/ConfigKeywordsColumns/ConfigKeywordsColumn";
import { getQueryDateFrom, getQueryDateTo, getSortParams } from "@/utils/getQueryParamTable";

const getQueryValue = (
  queryParams: URLSearchParams,
  key: string,
  defaultValue: string = ""
) => queryParams.get(key) ?? defaultValue;
const getQueryNumber = (
  queryParams: URLSearchParams,
  key: string,
  defaultValue: number
) => parseInt(getQueryValue(queryParams, key, String(defaultValue)), 10);
const getQueryArray = (queryParams: URLSearchParams, key: string) =>
  queryParams.getAll(key).flatMap((val) => val.split(","));

export const useConfigKeywords = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);

  const from = getQueryDateFrom(queryParams);
  const to = getQueryDateTo(queryParams);
  const text = getQueryValue(queryParams, "text");
  const activePage = getQueryNumber(queryParams, "page", 1);
  const limit = getQueryNumber(queryParams, "limit", 10);
  const color = getQueryArray(queryParams, "color");
  const speaker = getQueryArray(queryParams, "speaker");
  const orderBy = getSortParams(queryParams);

  const {
    data: alertKeywordsList,
    isLoading,
    isRefetching,
    refetch,
  } = useConfigKeywordsByPageAndLimit(
    activePage,
    limit,
    from,
    to,
    text,
    color,
    speaker,
    orderBy
  );
  const { results = [], totalPage = 0 } = alertKeywordsList ?? {};

  const [rowAction, setRowAction] = useState<DataTableRowAction<any> | null>(
    null
  );

  const headersLocales = useMemo(
    () => ({
      text: t("keywordsTab.table.text"),
      color: t("keywordsTab.table.color"),
      speaker: t("keywordsTab.table.speaker"),
      triggerThreshold: t("keywordsTab.table.triggerThreshold"),
      createdAt: t("keywordsTab.table.createdAt"),
      updatedAt: t("keywordsTab.table.updatedAt"),
      action: t("keywordsTab.table.action"),
    }),
    [t]
  );

  const sortColumns = useMemo(() => {
    const sortDirection = queryParams.get("sortDirection");
    const sortField = queryParams.get("sortField");

    if (sortField && sortDirection) {
      let id = "";
      id = sortField;

      if (!id) return [];
      return [
        {
          id,
          desc: sortDirection === "desc",
        },
      ];
    }
    return [];
  }, [queryParams]);

  const columns = useMemo(
    () => getConfigKeywordsColumns({ headersLocales, setRowAction, t }),
    [setRowAction, t]
  );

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
    [location, navigate]
  );

  const colorOptions = colorList.map((color) => ({
    label: (
      <div
        className="size-5 rounded-full"
        style={{ backgroundColor: color.code }}
      />
    ),
    value: color.code,
  }));

  const speakerOptions = [
    { label: t("keywordsTab.type.agent"), value: "agent" },
    { label: t("keywordsTab.type.customer"), value: "customer" },
    { label: t("keywordsTab.type.both"), value: "both" },
  ];

  const filterFields: DataTableFilterField<any>[] = [
    {
      id: "text",
      label: "Text",
      placeholder: t("keywordsTab.searchPlaceholder"),
    },
    {
      id: "color",
      label: t("keywordsTab.color"),
      options: colorOptions,
      isDisabledSearch: true,
    },
    {
      id: "speaker",
      label: t("keywordsTab.speaker"),
      options: speakerOptions,
      isDisabledSearch: true,
    },
  ];

  const { table } = useDataTable({
    data: results,
    columns,
    pageCount: totalPage,
    filterFields,
    shallow: false,
    clearOnDefault: true,
    sortColumns,
    getRowId: (originalRow) => originalRow.id,
    sortingCallback,
  });

  return {
    table,
    filterFields,
    rowAction,
    isLoading: false,
    setRowAction,
    refetch,
  };
};
