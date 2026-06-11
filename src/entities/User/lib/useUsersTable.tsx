import type { User } from "@/@types/users"
import { useUsersByPageAndLimit } from "../service/userService";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";
import { getColumns } from "../ui/UserTableColumn";
import { useDataTable } from "@/hooks/use-data-table";
import { getQueryNumber, getQueryValue } from "@/utils/getQueryParamTable";


export const useUsersTable = () => {
    const { t } = useTranslation();
    const queryParams = new URLSearchParams(location.search);
    const search = getQueryValue(queryParams, "firstName");
    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);

    const {
        data: users,
        isLoading,
        isRefetching,
        refetch
    } = useUsersByPageAndLimit(
        page - 1,
        limit,
        search,
    );

    const [rowAction, setRowAction] = useState<DataTableRowAction<User> | null>(
        null
    );
    const fetchedUserRoles = useMemo(() => users?.users ?? [], [users?.users]);

    const headersLocales = useMemo(
        () => ({
            fullname: t("user.fullName"),
            username: t("user.userName"),
            role: t("user.role"),
            status: t("user.status"),
            email: t("user.email"),
            refId:  t("user.refId"),
            group:  t("user.group"),
            actions: t("user.action"),
            btnEdit: t("user.btnEdit"),
            btnDelete: t("knowledgeBase.topicTable.columnHeader.btnDelete"),
        }),
        [t]
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales }),
        [setRowAction, t]
    );

    const filterFields: DataTableFilterField<User>[] = [
        {
            id: "firstName",
            label: "Name",
            placeholder: t("user.search"),
        },
    ];

    const { table } = useDataTable({
        data: fetchedUserRoles,
        columns,
        pageCount: users?.totalPage || 10,
        filterFields,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
    });

    return {
        table,
        rowAction,
        setRowAction,
        isLoading: isLoading,
        filterFields,
        users: fetchedUserRoles,
        refetch
    }
}

