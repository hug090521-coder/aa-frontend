import { useTranslation } from "react-i18next";
import { useCallback, useMemo, useState } from "react";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";
import { getQueryArray, getQueryDateFrom, getQueryDateTimeTo, getQueryNumber, getQueryValue, getSortParams } from "@/utils/getQueryParamTable";
import { useCallHistoriesByPage, useCallHistoryTotal } from "../service/callHistoryService";
import { getColumns } from "../ui/CallHistoryTableColumn";
import { useNavigate } from "react-router-dom";
import type { CallHistory } from "../types";


export const useCallHistoryTable = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);

    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);
    const type = getQueryValue(queryParams, "type", "all");
    const agent = getQueryValue(queryParams, "agent");
    const id = getQueryValue(queryParams, "id");
    const phone = getQueryValue(queryParams, "phone");
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTimeTo(queryParams);
    const teamId = getQueryValue(queryParams, "teamId");
    const tags = getQueryArray(queryParams, 'tags');
    const orderBy = getSortParams(queryParams, 'createdAt');

    const {
        data: callHistories,
        isLoading,
        isRefetching,
    } = useCallHistoriesByPage(
        page,
        limit,
        type === "all" ? undefined : type,
        agent,
        id,
        phone,
        from,
        to,
        teamId,
        tags,
        orderBy
    );

    const {
        data: callHistoriesTotal,
    } = useCallHistoryTotal(
        limit,
        type === "all" ? undefined : type,
        agent,
        id,
        phone,
        from,
        to,
        teamId,
        tags
    )


    const [rowAction, setRowAction] = useState<DataTableRowAction<CallHistory> | null>(
        null
    );
    // const fetchedSummaryTemplates = useMemo(() => callHistories ?? [], [callHistories]);

    const typeCallOptions = useMemo(() => {
        let totalCall = 0;
        let totalCallInbound = 0;
        let totalCallOutbound = 0;
        if (callHistoriesTotal) {
            totalCall = callHistoriesTotal.totalCall;
            totalCallInbound = callHistoriesTotal.totalCallInbound;
            totalCallOutbound = callHistoriesTotal.totalCallOutbound;
        }
        return [
            { label: t("callHistory.callHistoryTable.totalCall"), value: "all", count: totalCall },
            { label: t("callHistory.callHistoryTable.inbound"), value: "inbound", count: totalCallInbound },
            { label: t("callHistory.callHistoryTable.outbound"), value: "outbound", count: totalCallOutbound },
        ];
    }, [t, callHistoriesTotal]);

    const headersLocales = useMemo(
        () => ({
            start: t("callHistory.callHistoryTable.columnHeader.time"),
            duration: t("callHistory.callHistoryTable.columnHeader.duration"),
            holdDuration: t("callHistory.callHistoryTable.columnHeader.holdDuration"),
            id: t("callHistory.callHistoryTable.columnHeader.ucid"),
            agentName: t("callHistory.callHistoryTable.columnHeader.agentName"),
            group: t("callHistory.callHistoryTable.columnHeader.group"),
            type: t("callHistory.callHistoryTable.columnHeader.direction"),
            extension: t("callHistory.callHistoryTable.columnHeader.extension"),
            phone: t("callHistory.callHistoryTable.columnHeader.phone"),
            checkList: t("callHistory.callHistoryTable.columnHeader.checkList"),
            sentiment: t("callHistory.callHistoryTable.columnHeader.customerSentiment"),
            violation: t("callHistory.callHistoryTable.columnHeader.violation"),
            goodSignal: t("callHistory.callHistoryTable.columnHeader.goodSignal"),
            notice: t("callHistory.callHistoryTable.columnHeader.notice"),
            tag: t("callHistory.callHistoryTable.columnHeader.tag"),
            docId: t("callHistory.callHistoryTable.columnHeader.docId"),
            actions: t("callHistory.callHistoryTable.columnHeader.action"),
            summary: t("callHistory.callHistoryTable.columnHeader.summary"),
            btnDetail: t("callHistory.callHistoryTable.columnHeader.btnDetail"),
        }),
        [t]
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales, t }),
        [setRowAction, t]
    );

    const filterFields: DataTableFilterField<CallHistory>[] = [
        {
            id: "id",
            label: "",
            placeholder: t("callHistory.callHistoryTable.searchByUCID"),
        },
        {
            id: "phone",
            label: "",
            placeholder: t("callHistory.callHistoryTable.searchByPhone"),
        },
        {
            id: "agent",
            label: "",
            placeholder: t("callHistory.callHistoryTable.searchByAgent"),
        },
        {
            id: "type",
            label: "",
            options: typeCallOptions,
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
        data: callHistories || [],
        columns,
        pageCount: callHistoriesTotal?.totalPage || 1,
        filterFields,
        initialState: {
            columnPinning: {
                right: ["actions"],
                // left: ["startTime", "duration"]
            },
        },
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
        sortingCallback
    });

    return {
        table,
        rowAction,
        setRowAction,
        isLoading: isRefetching || isLoading,
        filterFields,
    };

}