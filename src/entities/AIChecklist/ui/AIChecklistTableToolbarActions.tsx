
import { type Table } from "@tanstack/react-table"
import { DatePickerRange } from "@/components/shadcn/date-picker-range"
import useTranslation from "@/utils/hooks/useTranslation"

import { type DataTableFilterField } from "@/@types/data-table"
import { InputIcon } from "@/components/shadcn/input-icon"
import { Search, X } from "lucide-react"
import { useMemo, useState } from "react"
import { DataTableFacetedFilter } from "@/components/template/DataTable/DataTableFacetedFilter"
import { Button } from "@/components/shadcn/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/shadcn/tabs"
import { CALL_TYPE } from "@/entities/CallHistory/types"

interface Props<TData>
    extends React.HTMLAttributes<HTMLDivElement> {
    table: Table<TData>,
    filterFields?: DataTableFilterField<TData>[]
}

export function AIChecklistTableToolbarActions<AIChecklist>({
    table,
    filterFields = [],
    children,
}: Props<AIChecklist>) {

    const column = table.getColumn("direction");
    const unknownValue = column?.getFilterValue() as string[] | undefined;
    const selectedValues = new Set(
        Array.isArray(unknownValue) ? unknownValue : []
    )

    const [activeTab, setActiveTab] = useState<string>(unknownValue ? unknownValue?.[0] : CALL_TYPE.CALLIN);

    const filterFieldByType = useMemo(() => {
        return filterFields.find((field) => field.id === "direction");
    }, [filterFields]);


    const onValueChangeCallType = (value: string) => {
        setActiveTab(value);
        selectedValues.clear();
        selectedValues.add(value);
        column?.setFilterValue(Array.from(selectedValues));
    }

    return (
        <div className="flex w-full items-center justify-between gap-2">
            <Tabs
                defaultValue={activeTab}
                onValueChange={onValueChangeCallType}
            >
                <TabsList className="flex gap-2 w-fit px-1 ">
                    {
                        filterFieldByType?.options?.map((option, index) => (
                            <TabsTrigger
                                key={index}
                                value={option.value}
                            >
                                {option.label} ({option.count})
                            </TabsTrigger>
                        ))
                    }
                </TabsList>
            </Tabs>
            {children}
        </div>
    )
}
