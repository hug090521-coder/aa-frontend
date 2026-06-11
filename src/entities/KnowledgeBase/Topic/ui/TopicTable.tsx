import { DataTable } from "@/components/template/DataTable/DataTable";
import { useTopicTable } from "../lib/useTopicTable";
import { DataTableToolbar } from "@/components/template/DataTable/DataTableToolbar";
import { TopicTableToolbarActions } from "./TopicTableToolbarActions";
import { EditTopicModal } from "./EditTopicModal";
import { DeleteTopicModal } from "./DeleteTopicModal";
import useTranslation from "@/utils/hooks/useTranslation";
import { ViewTopicModal } from "./ViewTopicModal";
import { TopicTableActionFloatingBar } from "./TopicTableActionFloatingBar";
import { EditTopicPriorityModal } from "./EditTopicPriorityModal";
import { useState } from "react";

export const TopicTable = () => {
  const { t } = useTranslation();

  const {
    table,
    filterFields,
    rowAction,
    setRowAction,
    isLoading,
    totalItem
  } = useTopicTable();

  const [priority, setPriority] = useState<string>("");
  const [topicIdSelecteds, setTopicIdSelecteds] = useState<string[]>([]);

  return (
    <>
      <DataTable
        table={table}
        loading={isLoading}
        floatingBar={
          <TopicTableActionFloatingBar
            table={table}
            setPriority={(val) => setPriority(val)}
            setIdSelecteds={(ids) => setTopicIdSelecteds(ids)}
            setRowAction={setRowAction}
          />}
      >
        <p className="font-semibold text-black">
          {t('knowledgeBase.topicTable.total')} ({totalItem})
        </p>
        <DataTableToolbar table={table} filterFields={filterFields}>
          <TopicTableToolbarActions table={table} />
        </DataTableToolbar>
      </DataTable>
      <EditTopicModal
        isOpened={rowAction?.type === "edit"}
        onClose={() => setRowAction(null)}
        topicData={rowAction?.row?.original ?? null}
      />
      <ViewTopicModal
        isOpened={rowAction?.type === "view"}
        onClose={() => setRowAction(null)}
        topicData={rowAction?.row?.original ?? null}
      />
      <DeleteTopicModal
        open={rowAction?.type === "delete"}
        onOpenChange={() => setRowAction(null)}
        topicSelected={rowAction?.row?.original ?? null}
      // isOpend={rowAction?.type === "delete"}
      // onClose={() => setRowAction(null)}
      // topicSelected={rowAction?.row.original ?? null}
      />
      {/* <DeleteTasksDialog
                open={rowAction?.type === "delete"}
                onOpenChange={() => setRowAction(null)}
                tasks={rowAction?.row.original ? [rowAction?.row.original] : []}
                showTrigger={false}
                onSuccess={() => rowAction?.row.toggleSelected(false)}
                /> */}
      <EditTopicPriorityModal
        table={table}
        open={rowAction?.type === "active"}
        onOpenChange={() => setRowAction(null)}
        priority={priority}
        topicIdSelecteds={topicIdSelecteds}
      />
    </>
  );
};
