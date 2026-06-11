import type { Role } from "@/@types/users";
import { useRolesByPageAndLimit } from "../service/userRoleService";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";
import { getColumns } from "../ui/UserRoleTableColumn";
import { useDataTable } from "@/hooks/use-data-table";
import { getQueryNumber, getQueryValue } from "@/utils/getQueryParamTable";


export const useUserRoleTable = () => {
    const { t } = useTranslation();
    const queryParams = new URLSearchParams(location.search);

    const name = getQueryValue(queryParams, "name");
    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);

    const {
        data: roles,
        isLoading,
        isRefetching,
    } = useRolesByPageAndLimit(
        name,
        page - 1,
        limit,
    );

    const [rowAction, setRowAction] = useState<DataTableRowAction<Role> | null>(
        null
    );
    const fetchedUserRoles = useMemo(() => roles?.roles ?? [], [roles?.roles]);

    const headersLocales = useMemo(
        () => ({
            name: t("user.roleManagement.roleName"),
            permissions: t("user.roleManagement.permission"),
            actions: t("user.action"),
            btnEdit:  t("user.roleManagement.editRole"),
            btnDelete: t("knowledgeBase.topicTable.columnHeader.btnDelete"),
        }),
        [t]
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales }),
        [setRowAction, t]
    );

    const filterFields: DataTableFilterField<Role>[] = [
        {
            id: "name",
            label: "Name",
            placeholder: t("user.search"),
        },
    ];

    const { table } = useDataTable({
        data: fetchedUserRoles,
        columns,
        pageCount: roles?.totalPage || 10,
        filterFields,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
    });

    return {
        table,
        rowAction,
        setRowAction,
        isLoading: isRefetching || isLoading,
        filterFields
    }
}