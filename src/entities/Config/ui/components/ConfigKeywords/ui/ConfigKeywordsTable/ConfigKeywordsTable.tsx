import { DataTable } from "@/components/template/DataTable/DataTable";
import ConfigKeywordsAction from "./ConfigKeywordsToolbar/ConfigKeywordsAction";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";
import { UpdateKeywordModal } from "../modal/UpdateKeywordModal";
import DeleteKeywordConfirmModal from "../modal/DeleteKeywordConfirmModal";
import { useConfigKeywords } from "../../lib/useConfigKeywords";
import ConfigKeywordsFloatingBar from "./ConfigKeywordsColumns/ConfigKeywordsFloatingBar";
import { useState } from "react";
import DeleteMultipleKeywordConfirmModal from "../modal/DeleteMultipleKeywordConfirmModal";

export function ConfigKeywordsTable() {
  const { table, filterFields, rowAction, isLoading, setRowAction } =
    useConfigKeywords();
  const [keywordsIdSelecteds, setKeywordsIdSelecteds] = useState<string[]>([])

  const clearAllSelectedId = () => {
    table.resetRowSelection()
  }

  return (
    <>
      <DataTable table={table} loading={isLoading} floatingBar={
        <ConfigKeywordsFloatingBar
          table={table}
          setIdSelecteds={(ids) => setKeywordsIdSelecteds(ids)}
          setRowAction={setRowAction}
        />
      }>
        <DataTableToolbar table={table} filterFields={filterFields}>
          <ConfigKeywordsAction />
        </DataTableToolbar>
      </DataTable>
      <UpdateKeywordModal
        isOpen={rowAction?.type === "edit"}
        keywordData={rowAction?.row?.original ?? null}
        onClose={() => setRowAction(null)}
      />
      <DeleteKeywordConfirmModal
        isOpen={rowAction?.type === "delete"}
        keywordData={rowAction?.row?.original}
        onClose={() => setRowAction(null)}
      />
      <DeleteMultipleKeywordConfirmModal
        isOpen={rowAction?.type === "active"}
        keywordList={keywordsIdSelecteds}
        clearAllSelectedId={clearAllSelectedId}
        onClose={() => setRowAction(null)}
      />
    </>
  );
}
