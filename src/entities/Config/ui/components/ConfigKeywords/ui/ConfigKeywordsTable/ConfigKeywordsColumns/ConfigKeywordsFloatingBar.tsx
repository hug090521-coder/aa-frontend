import { type DataTableRowAction } from "@/@types/data-table";
import { Button } from "@/components/shadcn/button";
import { DataTableActionFloatingBar } from "@/components/template/DataTable/DataTableActionFloatingBar";
import { type Table } from "@tanstack/react-table";
import React from "react";
import { useTranslation } from "react-i18next";
import { LuTrash2 } from "react-icons/lu";

type Props = {
  table: Table<AlertKeyword>;
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<AlertKeyword> | null>
  >;
  setIdSelecteds: (ids: string[]) => void;
};

function ConfigKeywordsFloatingBar({
  table,
  setIdSelecteds,
  setRowAction,
}: Props) {
  const { t } = useTranslation();
  const rows = Object.keys(table.getState().rowSelection);

  const handleDelete = () => {
    setIdSelecteds(rows);
    setRowAction({ row: null, type: "active" });
  };

  return (
    <DataTableActionFloatingBar table={table} visible={rows.length > 0}>
      <span className="whitespace-nowrap text-xs text-black items-start">
        {t("keywordsTab.table.action")}:
      </span>
      <Button
        variant={"outline"}
        className="text-xs text-red-alert h-7 px-[6px] bg-white hover:text-red-alert hover:border-red-200 hover:bg-red-50"
        onClick={handleDelete}
      >
        <LuTrash2 /> {t('common.delete')}
      </Button>
    </DataTableActionFloatingBar>
  );
}

export default ConfigKeywordsFloatingBar;
