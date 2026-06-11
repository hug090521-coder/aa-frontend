import useTranslation from "@/utils/hooks/useTranslation";
import { useSummaryTemplateTable } from "../lib/useSummaryTemplateTable";
import { DataTableWithCollapsible } from "@/components/template/DataTable/DataTableWithCollapsible";
import { NodesCollapsibleContent } from "./components/NodesCollapsibleContent";
import { SummaryTemplateTableToolbarActions } from "./SummaryTemplateTableToolbarActions";
import { EditSummaryTemplateModal } from "./EditSummaryTemplateModal";
import { DeleteSummaryTemplateModal } from "./DeleteSummaryTemplateModal";
import { ActiveSummaryTemplateModal } from "./ActiveSummaryTemplateModal";
import { DuplicateSummaryTemplateModal } from "./DuplicateSummaryTemplateModal";
import { SetDefaultSummaryTemplateModal } from "./SetDefaultSummaryTemplateModal";

export const SummaryTemplateTable = () => {
    const { t } = useTranslation();

    const {
        table,
        rowAction,
        setRowAction,
        totalItem,
        filterFields,
        isLoading,
    } = useSummaryTemplateTable();

    return (
        <>
            <DataTableWithCollapsible
                table={table}
                loading={isLoading}
                renderCollapsibleContent={({ row }) => (
                    <NodesCollapsibleContent
                        row={row}
                        totalColumns={table.getAllColumns().length}
                    />
                )}
            >
                <div className="w-full flex items-end justify-between">
                    <p className="font-semibold text-black">
                        {t("summaryTemplate.total")} ({totalItem})
                    </p>
                    <SummaryTemplateTableToolbarActions table={table}  filterFields={filterFields}/>
                </div>
            </DataTableWithCollapsible >

            <EditSummaryTemplateModal
                isOpened={rowAction?.type === "edit"}
                onOpen={() => setRowAction(null)}
                summaryTemplateSelected={rowAction?.row?.original ?? null}
            />
            <DeleteSummaryTemplateModal
                isOpened={rowAction?.type === "delete"}
                onOpen={() => setRowAction(null)}
                summaryTemplateSelected={rowAction?.row?.original ?? null}
            />
            <ActiveSummaryTemplateModal
                isOpened={rowAction?.type === "active"}
                onOpen={() => setRowAction(null)}
                summaryTemplateSelected={rowAction?.row?.original ?? null}
            />
            <SetDefaultSummaryTemplateModal
                isOpened={rowAction?.type === "isDefault"}
                onOpen={() => setRowAction(null)}
                summaryTemplateSelected={rowAction?.row?.original ?? null}
            />
            <DuplicateSummaryTemplateModal
                isOpened={rowAction?.type === "duplicate"}
                onOpen={() => setRowAction(null)}
                summaryTemplateSelected={rowAction?.row?.original ?? null}
            />
        </>
    )
}