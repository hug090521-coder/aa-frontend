import useTranslation from '@/utils/hooks/useTranslation';
import { useMemo, useState } from 'react'
import { getColumns } from '../ui/components/AIGuidanceTableColumn';
import type { DataTableFilterField, DataTableRowAction } from '@/@types/data-table';
import { useDataTable } from '@/hooks/use-data-table';
import { useGetAiGuidancesByPage } from '../service/aiGuidance';
import { getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryValue } from '@/utils/getQueryParamTable';

export const useAIGuidanceTable = () => {
    const queryParams = new URLSearchParams(location.search);
    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTo(queryParams);
    const name = getQueryValue(queryParams, "name");

    const { data, isLoading } = useGetAiGuidancesByPage(page, limit, from, to, name);

    const fetchedAIGuidance: AiGuidanceTable[] = useMemo(
        () => data?.results.map((aiGuidance) => ({
            id: aiGuidance.id ?? '',
            name: aiGuidance.name,
            active: aiGuidance.active ?? false,
            createdAt: aiGuidance.createdAt,
            updatedAt: aiGuidance.updatedAt,
            groupId: aiGuidance.groupId,
            groupName: aiGuidance.groupName,
            tagQuantity: aiGuidance.guidanceTags.length,
            tags: aiGuidance.guidanceTags
        })) ?? [],
        [data]
    )

    const { t } = useTranslation();
    const [rowAction, setRowAction] = useState<DataTableRowAction<AiGuidanceTable> | null>(
        null
    );

    const headersLocales = useMemo(() => ({
        name: t("aiGuidance.aiGuidanceColumn.name"),
        groupName: t("aiGuidance.aiGuidanceColumn.groupName"),
        tagQuantity: t("aiGuidance.aiGuidanceColumn.tagQuantity"),
        createdAt: t("aiGuidance.aiGuidanceColumn.createdAt"),
        updatedAt: t("aiGuidance.aiGuidanceColumn.updatedAt"),
        active: t("aiGuidance.aiGuidanceColumn.active"),
        actions: t("aiGuidance.aiGuidanceColumn.action"),
        btnEdit: t("aiGuidance.aiGuidanceColumn.btnEdit"),
        btnDuplicate: t("aiGuidance.aiGuidanceColumn.btnDuplicate"),
        btnDelete: t("aiGuidance.aiGuidanceColumn.btnDelete"),
    }), [t])

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales }),
        [setRowAction, headersLocales]
    );
    const filterFields: DataTableFilterField<Pick<AiGuidance, 'name'>>[] = [
        {
            id: "name",
            label: "",
            placeholder: "Nhập tên bộ AI Guidance để tìm kiếm",
        },
    ];

    const { table } = useDataTable<AiGuidanceTable>({
        data: fetchedAIGuidance,
        columns,
        filterFields,
        pageCount: data?.totalPage || 1,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,

    })
    return { table, filterFields, rowAction, setRowAction, totalItem: data?.totalItem, isLoading }
}
