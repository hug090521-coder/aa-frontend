import { Button } from "@/components/shadcn/button"
import { Checkbox } from "@/components/shadcn/checkbox"
import { Command, CommandGroup, CommandItem, CommandList } from "@/components/shadcn/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover"
import useTranslation from "@/utils/hooks/useTranslation"
import { type Table } from "@tanstack/react-table"
import { HiOutlineAdjustmentsHorizontal } from "react-icons/hi2"

interface TableViewOptionsProps<TData> {
    table: Table<TData>
}

export function TableViewOptions<TData>({
    table
}: TableViewOptionsProps<TData>) {

    const { t } = useTranslation();

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    variant={'outline'}
                    size={'sm'}
                >
                    <HiOutlineAdjustmentsHorizontal />
                    {t("callHistory.callHistoryTable.columnHidden.title")}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[25rem] p-0" align="end">
                <Command>
                    {/* <CommandInput placeholder={""} /> */}
                    <CommandList className="max-h-full">
                        {/* <CommandEmpty></CommandEmpty> */}
                        <CommandGroup className="max-h-[18.75rem] overflow-y-auto overflow-x-hidden">
                            <div className="w-full border-b border-gray-200 p-1.5">
                                <CommandItem
                                    key={'all'}
                                    onSelect={() =>
                                        table.toggleAllColumnsVisible(!table.getIsAllColumnsVisible())
                                    }
                                    className="p-1.5"
                                >
                                    <Checkbox
                                        id={"all"}
                                        checked={table.getIsAllColumnsVisible()}
                                    />
                                    <span>
                                        {t("callHistory.callHistoryTable.columnHidden.all")}
                                    </span>
                                </CommandItem>
                            </div>
                            <div className="grid grid-cols-2 gap-1 p-1.5 my-1">
                                {table
                                    .getAllColumns()
                                    .filter(
                                        (column) =>
                                            typeof column.accessorFn !== "undefined" &&
                                            column.getCanHide()
                                    )
                                    .map((column) => {
                                        return (
                                            <CommandItem
                                                key={column.id}
                                                onSelect={() =>
                                                    column.toggleVisibility(!column.getIsVisible())
                                                }
                                                className="p-1.5"
                                            >
                                                <Checkbox
                                                    id={column.id}
                                                    checked={column.getIsVisible()}
                                                />
                                                <span className="truncate">
                                                    {t(`callHistory.callHistoryTable.columnHidden.${column.id}`)}
                                                </span>
                                            </CommandItem>
                                        )
                                    })}
                            </div>
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}