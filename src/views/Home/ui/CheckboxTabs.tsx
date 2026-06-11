import { Button } from "@/components/shadcn/button"
import { Checkbox } from "@/components/shadcn/checkbox"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/shadcn/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/shadcn/popover"
import { ListChecks } from "lucide-react"
import { type FC } from "react"
import { useHome } from "../lib/useHome"

type CheckboxTabsProps = {
    options: Option[]
    selecteds: Option[];
}

type Option = {
    id: string,
    name: string
}

export const CheckboxTabs: FC<CheckboxTabsProps> = ({ selecteds, options }) => {

    const selectedValues = new Set(selecteds.map(x => x.id));

    const {
        dashboardSelecteds,
        setDashboardSelecteds,
    } = useHome();


    const onClickOption = (option: Option, isSelected: boolean) => {
        let dashboardSelectedsNew = dashboardSelecteds;
        if (isSelected) {
            if (dashboardSelectedsNew.length > 1) {
                dashboardSelectedsNew = dashboardSelectedsNew.filter(obj => obj.id !== option.id);
            }
        }
        else {
            dashboardSelectedsNew = [...dashboardSelectedsNew, option];
        }
        setDashboardSelecteds(dashboardSelectedsNew);
    }

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 border text-black">
                    <ListChecks className="size-6 " />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[12.5rem] p-0" align="start">
                <Command>
                    <CommandInput placeholder={""} />
                    <CommandList className="max-h-full">
                        <CommandEmpty></CommandEmpty>
                        <CommandGroup className="max-h-[18.75rem] overflow-y-auto overflow-x-hidden">
                            {options.map((option) => {
                                const isSelected = selectedValues.has(option.id)
                                return (
                                    <CommandItem
                                        key={option.id}
                                        onSelect={() => onClickOption(option, isSelected)}
                                    >
                                        <Checkbox
                                            id={option.id}
                                            checked={isSelected}
                                        />
                                        <span>{option.name}</span>
                                    </CommandItem>
                                )
                            })}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover >
    )
}