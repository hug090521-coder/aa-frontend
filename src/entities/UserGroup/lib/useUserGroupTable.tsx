import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";
import { getColumns } from "../ui/UserGroupTableColumn";
import { useDataTable } from "@/hooks/use-data-table";
import { getQueryNumber, getQueryValue } from "@/utils/getQueryParamTable";
import { useUserGroups } from "../service/userGroupService";
import { type UserGroup } from "../types/user-group";


export const useUserGroupTable = () => {
    const { t } = useTranslation();
    const queryParams = new URLSearchParams(location.search);
    const search = getQueryValue(queryParams, "name");
    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);

    const {
        data: userGroups,
        isLoading,
        isRefetching
    } = useUserGroups(
        page - 1,
        limit,
        search,
    );

    const [rowAction, setRowAction] = useState<DataTableRowAction<UserGroup> | null>(
        null
    );
    const fetchedUserGroups = useMemo(() => userGroups?.userGroups ?? [], [userGroups?.userGroups]);

    const headersLocales = useMemo(
        () => ({
            name: t("userGroup.name"),
            code: t("userGroup.code"),
            status: t("userGroup.status"),
            leader: t("userGroup.leader"),
            member: t("userGroup.member"),
            actions: t("userGroup.actions"),
            btnEdit: t("userGroup.btnEdit"),
            btnDelete: t("userGroup.btnDelete"),
        }),
        [t]
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales }),
        [setRowAction, t]
    );

    const filterFields: DataTableFilterField<UserGroup>[] = [
        {
            id: "name",
            label: "Name",
            placeholder: t("user.search"),
        },
    ];

    const { table } = useDataTable({
        data: fetchedUserGroups,
        columns,
        pageCount: userGroups?.totalPage || 10,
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
        filterFields
    }
}

