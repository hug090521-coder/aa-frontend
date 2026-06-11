import useTranslation from '@/utils/hooks/useTranslation';
import { useMemo, useState } from 'react'
import GetColumnSeatMap from '../ui/components/GetColumnSeatMap';
import type { DataTableFilterField, DataTableRowAction } from '@/@types/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { useGetSeatMapsByPage } from '../service/settingSeatMapService';
import { getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryValue } from '@/utils/getQueryParamTable';

export const useTableSeatMap = () => {
    const queryParams = new URLSearchParams(location.search);
    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTo(queryParams);
    const name = getQueryValue(queryParams, "name");
    const branch = getQueryValue(queryParams, "branch");
    const { t } = useTranslation();
    const { data: seatMap, isLoading } = useGetSeatMapsByPage(
        page, limit, from, to, name, branch
    );

    const fetchedSeatMaps = useMemo(() => seatMap?.results ?? [], [seatMap?.results])

    const [rowAction, setRowAction] = useState<DataTableRowAction<SeatMap> | null>(
        null
    );

    const headersLocales = useMemo(() => ({
        name: t("settingSeatMap.table.columnHeader.name"),
        branch: t("settingSeatMap.table.columnHeader.branch"),
        createdAt: t("settingSeatMap.table.columnHeader.createdAt"),
        updatedAt: t("settingSeatMap.table.columnHeader.updatedAt"),
        actions: t("settingSeatMap.table.columnHeader.action"),
        btnEdit: t("settingSeatMap.table.columnHeader.btnEdit"),
        btnDelete: t("settingSeatMap.table.columnHeader.btnDelete"),
    }), [t])

    const columns = useMemo(
        () => GetColumnSeatMap({ setRowAction, headersLocales }),
        [setRowAction, headersLocales]
    );

    const filterFields: DataTableFilterField<SeatMap>[] = [
        {
            id: "name",
            label: "",
            placeholder: t("settingSeatMap.table.filter.searchPlaceholder"),
        },
    ];

    const { table } = useDataTable({
        data: fetchedSeatMaps,
        columns,
        pageCount: seatMap?.totalPage || 1,
        filterFields,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
    });
    return {
        table,
        filterFields,
        rowAction,
        setRowAction,
        isLoading,
        totalItem: seatMap?.totalItem
    }
}
