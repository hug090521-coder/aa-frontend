import useTranslation from "@/utils/hooks/useTranslation";
import { useTableSeatMap } from "../../lib/useTableSeatMap";
import { DataTable } from "@/components/template/DataTable/DataTable";
import { useState } from "react";
import { SeatMapTableToolbarActions } from "./SeatMapTableToolbarActions";
import SettingSeatMap from "./SettingSeatMap";
import { DeleteSeatMapModal } from "./DeleteSeatMapModal";

const SeatMapTable = () => {
  const { t } = useTranslation();
  const [isCreate, setIsCreate] = useState(false);
  const { table, rowAction, setRowAction, totalItem, isLoading, filterFields } =
    useTableSeatMap();
  return (
    <>
      {!isCreate && rowAction?.type !== "edit" && (
        <DataTable table={table} loading={isLoading}>
          <div className="w-full flex items-center justify-between">
            <p className="font-semibold text-black whitespace-nowrap">
              {t("settingSeatMap.total")} ({totalItem})
            </p>
            <SeatMapTableToolbarActions
              table={table}
              filterFields={filterFields}
              onCreate={() => setIsCreate(true)}
            />
          </div>
        </DataTable>
      )}
      {(isCreate || rowAction?.type === "edit") && (
        <SettingSeatMap
          onBack={() => {
            setRowAction(null);
            setIsCreate(false);
          }}
          seatMapSelected={rowAction?.row?.original}
        />
      )}
      <DeleteSeatMapModal
        isOpen={rowAction?.type === "delete"}
        onOpenChange={() => setRowAction(null)}
        seatMapSelected={rowAction?.row?.original ?? null}
      />
    </>
  );
};

export default SeatMapTable;
