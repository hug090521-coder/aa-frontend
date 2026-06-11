import { useDataTable } from "@/hooks/use-data-table";
import { useCallback, useMemo, useState } from "react";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";

import useTranslation from "@/utils/hooks/useTranslation";
import type { Notification, } from "../types";
import { useNotificationsTable } from "../service/notificationService";
import { getColumns } from "../ui/NotificationTableColumns";
import { getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryValue, getSortParams } from "@/utils/getQueryParamTable";
import { useNavigate } from "react-router-dom";


export const useNotificationTable = () => {
    const { t } = useTranslation();
    const queryParams = new URLSearchParams(location.search);
    const navigate = useNavigate();

    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);
    const title = getQueryValue(queryParams, "title");
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTo(queryParams);
    const orderBy = getSortParams(queryParams);
    const {
        data: notifications,
        isLoading,
        isError,
        isFetching,
    } = useNotificationsTable(
        page,
        limit,
        from, 
        to,
        title,
        orderBy
    );

    const fetchedNotifications = useMemo(() => {
        if (!notifications?.results) return [];
        return notifications.results.map((noti, index) => ({
            ...noti,
            stt: (limit * (page - 1) + index + 1),
        }));
    }, [notifications]);

    const [rowAction, setRowAction] = useState<DataTableRowAction<Notification> | null>(null)

    const headersLocales = useMemo(
        () => ({
            stt: t('notificationTable.column.stt'),
            title: t('notificationTable.column.title'),
            message: t('notificationTable.column.message'),
            recipient: t('notificationTable.column.recipient'),
            createdAt: t('notificationTable.column.createdAt'),
            updatedAt: t('notificationTable.column.updatedAt'),
            actions: t('notificationTable.column.action'),
            btnEdit: t('knowledgeBase.topicTable.columnHeader.btnEdit'),
            btnDelete: t('knowledgeBase.topicTable.columnHeader.btnDelete'),
        }),
        [t],
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales }),
        [setRowAction, t]
    )


    const filterFields: DataTableFilterField<Notification>[] = [
        {
            id: "title",
            label: "Title",
            placeholder: t('notificationTable.column.searchPlaceholder'),
        },
    ]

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

    const { table } = useDataTable({
        data: fetchedNotifications,
        columns,
        pageCount: notifications?.totalPage ?? 1,
        filterFields,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
        sortingCallback
    })


    return {
        table,
        filterFields,
        rowAction,
        setRowAction,
        isLoading,
    };
};