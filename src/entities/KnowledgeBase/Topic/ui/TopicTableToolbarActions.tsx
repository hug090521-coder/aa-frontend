
import { type Table } from "@tanstack/react-table"
import type { Topic } from "../types"
import { DatePickerRange } from "@/components/shadcn/date-picker-range"
import useTranslation from "@/utils/hooks/useTranslation"

interface TopicTableToolbarActionsProps {
  table: Table<Topic>
}

export function TopicTableToolbarActions({
  table,
}: TopicTableToolbarActionsProps) {

  const { t } = useTranslation();

  return (
    <div className="flex items-center gap-2">
      <DatePickerRange
        placeholder={t("common.datePickerRangePlaceholder")}
      />
    </div>
  )
}
