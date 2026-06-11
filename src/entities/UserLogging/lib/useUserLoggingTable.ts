import { useDataTable } from "@/hooks/use-data-table";
import { useUserLoggingFilter } from "../service/userLoggingService";
import { useCallback, useMemo, useState } from "react";
import type {
  DataTableFilterField,
  DataTableRowAction,
} from "@/@types/data-table";
import type { Log } from "../types";
import useTranslation from "@/utils/hooks/useTranslation";
import { getColumns } from "../ui/UserLoggingColumns";
import { useRoles } from "@/entities/UserRole/service/userRoleService";
import { useNavigate } from "react-router-dom";
import { getQueryArray, getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryValue, getSortParams } from "@/utils/getQueryParamTable";


export const useUserLoggingTable = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const queryParams = new URLSearchParams(location.search);

  const page = getQueryNumber(queryParams, "page", 1);
  const limit = getQueryNumber(queryParams, "limit", 10);
  const from = getQueryDateFrom(queryParams);
  const to = getQueryDateTo(queryParams);
  const types = getQueryArray(queryParams, "type");
  const roles = getQueryArray(queryParams, "role");
  const orderBy = getSortParams(queryParams);
  const description = getQueryValue(queryParams, "description");
  const {
    data: userLogs,
    isLoading,
    isRefetching,
  } = useUserLoggingFilter(
    page - 1,
    limit,
    from,
    to,
    types,
    roles,
    description,
    orderBy
  );

  const fetchedLogs = useMemo(() => userLogs?.logs ?? [], [userLogs?.logs]);

  const [rowAction, setRowAction] = useState<DataTableRowAction<Log> | null>(
    null
  );

  const headersLocales = useMemo(
    () => ({
      createdAt: t("user.logging.table.createdAt"),
      updater: t("user.logging.table.updater"),
      role: t("user.logging.table.role"),
      type: t("user.logging.table.type"),
      action: t("user.logging.table.action"),
      description: t("user.logging.table.description"),
    }),
    [setRowAction, t]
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
    () => getColumns({ setRowAction, headersLocales }),
    [setRowAction, t]
  );

  const { data: rolesData } = useRoles();
  const typeOptions = useMemo(() => [
    { label: t("user.logging.authentication"), value: "authentication" },
    { label: t("user.logging.authorization"), value: "authorization" },
  ], [t]);

  const roleOptions = useMemo(() => {
    if (rolesData && rolesData?.length > 0) {
      return rolesData.map((role) => ({ label: role.name, value: role.id }));
    } else {
      return [];
    }
  }, [rolesData?.length]);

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

  const filterFields = useMemo<DataTableFilterField<Log>[]>(() => {
    return [
      {
        id: "description",
        label: t("user.logging.filter.description"),
        placeholder: t("user.logging.filter.description"),
      },
      {
        id: "type",
        label: t("user.logging.filter.type"),
        options: typeOptions,
      },
      {
        id: "role" as keyof Log,
        label: t("user.logging.filter.role"),
        options: roleOptions,
      },
    ];
  }, [roleOptions.length, t]);

  const { table } = useDataTable({
    data: fetchedLogs,
    columns,
    pageCount: userLogs?.totalPage || 10,
    filterFields,
    shallow: false,
    clearOnDefault: true,
    enableMultiSort: false,
    sortColumns,
    getRowId: (originalRow) => originalRow.id,
    sortingCallback,
  });

  return {
    table,
    isLoading: isLoading,
    filterFields,
  };
};
