import useTranslation from "@/utils/hooks/useTranslation";
import { useEffect, useMemo, useState } from "react";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";
import { getColumns } from "../ui/AIChecklistTableColumn";
import { getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryValue } from "@/utils/getQueryParamTable";
import { useAIChecklistsByPage } from "../service/aiChecklistService";
import type { AIChecklist } from "../types";
import type { DropResult } from "@hello-pangea/dnd";
import reoderArray from "@/utils/reoderArray";
import { useReorderAIChecklistService } from "../service/reorderAIChecklistService";
import { CALL_TYPE } from "@/entities/CallHistory/types";


export const useAIChecklistTable = () => {
    const { t } = useTranslation();

    const queryParams = new URLSearchParams(location.search);

    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTo(queryParams);
    const name = getQueryValue(queryParams, "name");
    const direction = getQueryValue(queryParams, "direction", CALL_TYPE.CALLIN);

    const {
        data: aiChecklists,
        isLoading,
        refetch: refetchAIChecklists,
    } = useAIChecklistsByPage(
        page,
        limit,
        from,
        to,
        name,
        direction,
    );

    const {
        mutateAsync: mutateAsyncReorder,
    } = useReorderAIChecklistService();

    const [rowAction, setRowAction] = useState<DataTableRowAction<AIChecklist> | null>(
        null
    );

    const [orderIds, setOrderIds] = useState<string[]>([]);

    const fetchedAIChecklists = useMemo(() => aiChecklists?.results ?? [], [aiChecklists?.results]);

    const isTotalExceed = useMemo(() => {
        if (!aiChecklists) return false;

        return aiChecklists.results.filter(checklist => checklist.active && checklist.direction === direction).length > 15;
    }, [aiChecklists, direction]);

    const directionOptions = useMemo(() => {
        let totalCallin = 0;
        let totalCallout = 0;
        if (aiChecklists) {
            totalCallin = aiChecklists.totalCallin;
            totalCallout = aiChecklists.totalCallout;
        }
        return [
            { label: t("aiChecklist.table.inbound"), value: CALL_TYPE.CALLIN, count: totalCallin },
            { label: t("aiChecklist.table.outbound"), value: CALL_TYPE.CALLOUT, count: totalCallout },
        ];
    }, [t, aiChecklists]);

    const headersLocales = useMemo(
        () => ({
            name: t("aiChecklist.table.columnHeader.name"),
            createdAt: t("aiChecklist.table.columnHeader.createdAt"),
            updatedAt: t("aiChecklist.table.columnHeader.updatedAt"),
            active: t("aiChecklist.table.columnHeader.active"),
            action: t("aiChecklist.table.columnHeader.action"),
        }),
        [t]
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales }),
        [setRowAction, t]
    );

    const filterFields: DataTableFilterField<AIChecklist>[] = [
        {
            id: "name",
            label: "",
            placeholder: t("aiChecklist.table.searchPlaceholder"),
        },
        {
            id: "direction",
            label: "",
            options: directionOptions,
        },
    ];

    const { table } = useDataTable({
        data: fetchedAIChecklists,
        columns,
        filterFields,
        pageCount: aiChecklists?.totalPage || 1,
        pageSizeDefault: 10,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
    });

    const handleReorderAIChecklist = (dragEndResult: DropResult) => {
        if (!dragEndResult.destination) {
            return
        }

        const { source, destination } = dragEndResult;
        if (
            source.droppableId === destination.droppableId &&
            source.index === destination.index
        ) {
            return
        }

        const newOrdered = reoderArray(
            orderIds,
            source.index,
            destination.index,
        )
        setOrderIds(newOrdered);
        mutateAsyncReorder({ ids: newOrdered, direction })
            .then(() => refetchAIChecklists());
    }

    useEffect(() => {
        if (aiChecklists?.results) {
            setOrderIds(aiChecklists.results.map(item => item.id));
        }
    }, [aiChecklists?.results])

    useEffect(() => {
        if (direction || name || from || to) {
            table.getColumn("page")?.setFilterValue(1);   // reset page
        }
    }, [direction, name, from, to, table]);

    return {
        table,
        filterFields,
        rowAction,
        setRowAction,
        isLoading,
        isTotalExceed,
        totalItem: aiChecklists?.totalItem,
        handleReorderAIChecklist,
    };

}