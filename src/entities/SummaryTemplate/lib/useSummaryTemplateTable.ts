import useTranslation from "@/utils/hooks/useTranslation";
import { useSummaryTemplatesByPage } from "../service/summaryTemplateService";
import { useCallback, useMemo, useState } from "react";
import { useDataTable } from "@/hooks/use-data-table";
import type { DataTableFilterField, DataTableRowAction } from "@/@types/data-table";
import type { SummaryTemplate } from "../types";
import { getColumns } from "../ui/SummaryTemplateTableColumn";
import { getQueryArray, getQueryDateFrom, getQueryDateTo, getQueryNumber, getQueryValue, getSortParams } from "@/utils/getQueryParamTable";
import { usePermissions } from "@/hooks/usePermissions";
import { PermissionCode } from "@/@types/users";
import { useNavigate } from "react-router-dom";
import { useSummaryTemplate } from "./useSummaryTemplate";


export const useSummaryTemplateTable = () => {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();
    const navigate = useNavigate();
    const queryParams = new URLSearchParams(location.search);
    const name = getQueryValue(queryParams, "name");
    const page = getQueryNumber(queryParams, "page", 1);
    const limit = getQueryNumber(queryParams, "limit", 10);
    const from = getQueryDateFrom(queryParams);
    const to = getQueryDateTo(queryParams);
    const directions = getQueryArray(queryParams, "nodeGroupName");
    // const sort = formattedOrderBy(queryParams.getAll("sort"));
    const orderBy = getSortParams(queryParams);


    const canConfigSummaryTemplate = hasPermission(PermissionCode.SUMMARY_TEMPLATE_CONFIG);

    const {
        data: summaryTemplates,
        isLoading,
    } = useSummaryTemplatesByPage(
        page,
        limit,
        from,
        to,
        name,
        directions,
        orderBy,
    );

    const {
        nodeGroups,
    } = useSummaryTemplate();

    const [rowAction, setRowAction] = useState<DataTableRowAction<SummaryTemplate> | null>(
        null
    );
    const fetchedSummaryTemplates = useMemo(() => summaryTemplates?.results.filter(summaryTemplate => !summaryTemplate.deleted) ?? [], [summaryTemplates?.results]);

    const headersLocales = useMemo(
        () => ({
            name: t("summaryTemplate.summaryTemplateColumn.name"),
            nodeGroupName: t("summaryTemplate.summaryTemplateColumn.nodeGroupName"),
            type: t("summaryTemplate.summaryTemplateColumn.type"),
            node: t("summaryTemplate.summaryTemplateColumn.node"),
            createdAt: t("summaryTemplate.summaryTemplateColumn.createdAt"),
            updatedAt: t("summaryTemplate.summaryTemplateColumn.updatedAt"),
            active: t("summaryTemplate.summaryTemplateColumn.active"),
            isDefault: t("summaryTemplate.summaryTemplateColumn.default"),
            actions: t("summaryTemplate.summaryTemplateColumn.action"),
            btnEdit: t("summaryTemplate.summaryTemplateColumn.btnEdit"),
            btnDuplicate: t("summaryTemplate.summaryTemplateColumn.btnDuplicate"),
            btnDelete: t("knowledgeBase.topicTable.columnHeader.btnDelete"),
        }),
        [t]
    );

    const columns = useMemo(
        () => getColumns({ setRowAction, headersLocales, canConfigSummaryTemplate }),
        [setRowAction, t, canConfigSummaryTemplate]
    );


    const nodeGroupOptions = useMemo(() => {
        if (nodeGroups && nodeGroups?.length > 0) {
            return nodeGroups.map((nodeGroup) => ({ label: nodeGroup.name, value: nodeGroup.direction }));
        } else {
            return [];
        }
    }, [nodeGroups]);

    const filterFields = useMemo<DataTableFilterField<SummaryTemplate>[]>(() => [
        {
            id: "name",
            label: "Name",
            placeholder: t('summaryTemplate.summaryTemplateColumn.searchPlaceholder'),
        },
        {
            id: "nodeGroupName",
            label: t('summaryTemplate.summaryTemplateColumn.directionFilter'),
            options: nodeGroupOptions
        },
    ], [nodeGroupOptions, t]);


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
        data: fetchedSummaryTemplates,
        columns,
        pageCount: summaryTemplates?.totalPage || 1,
        filterFields,
        getRowId: (originalRow) => originalRow.id,
        shallow: false,
        clearOnDefault: true,
        sortingCallback
    });

    return {
        table,
        rowAction,
        filterFields,
        setRowAction,
        isLoading: isLoading,
        totalItem: summaryTemplates?.totalItem,
        nodeGroupOptions,
    };

}