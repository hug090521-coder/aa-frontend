import type { Table } from "@tanstack/react-table";

import { Separator } from "@/components/shadcn/separator";
import { TopicPriority, type Topic } from "../types";
import {
  DataTableActionFloatingBar,
} from "@/components/template/DataTable/DataTableActionFloatingBar";
import { Button } from "@/components/shadcn/button";
import { FiFlag } from "react-icons/fi";
import { type DataTableRowAction } from "@/@types/data-table";
import useTranslation from "@/utils/hooks/useTranslation";

interface Props {
  table: Table<Topic>;
  setRowAction: React.Dispatch<
    React.SetStateAction<DataTableRowAction<Topic> | null>
  >,
  setPriority: (val: string) => void;
  setIdSelecteds: (ids: string[]) => void;
}

export function TopicTableActionFloatingBar({
  table,
  setPriority,
  setIdSelecteds,
  setRowAction,
}: Props) {
  const { t } = useTranslation();
  // const rows = table.getFilteredSelectedRowModel().rows;
  const rows = Object.keys(table.getState().rowSelection);


  const onClickPriority = (priority: string) => {
    setPriority(priority);
    setIdSelecteds(rows);
    setRowAction({ row: null, type: "active" })
  }

  return (
    <DataTableActionFloatingBar
      table={table}
      visible={rows.length > 0}
    >
      <span className="whitespace-nowrap text-xs text-black items-start">
        {t('knowledgeBase.updatePriorityModal.title')}:
      </span>
      <Button
        variant={'outline'}
        size={'sm'}
        onClick={() => onClickPriority(TopicPriority.LOW)}
      >
        <FiFlag />
        {t(`knowledgeBase.topicTable.optionPriorities.1`)}
      </Button>
      <Separator
        orientation="vertical"
        className="hidden data-[orientation=vertical]:h-5 sm:block"
      />
      <Button
        variant={'outline'}
        size={'sm'}
        onClick={() => onClickPriority(TopicPriority.MEDIUM)}
        className="text-primary hover:text-primary"
      >
        <FiFlag />
        {t(`knowledgeBase.topicTable.optionPriorities.2`)}
      </Button>
      <Separator
        orientation="vertical"
        className="hidden data-[orientation=vertical]:h-5 sm:block"
      />
      <Button
        variant={'outline'}
        size={'sm'}
        onClick={() => onClickPriority(TopicPriority.HIGH)}
        className="text-red-500 hover:text-red-500"
      >
        <FiFlag />
        {t(`knowledgeBase.topicTable.optionPriorities.3`)}
      </Button>
    </DataTableActionFloatingBar>
  );
}
