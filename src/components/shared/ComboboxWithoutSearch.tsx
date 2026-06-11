"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/shadcn/button"
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandItem,
    CommandList,
} from "@/components/shadcn/command"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/shadcn/popover"
import { useTranslation } from "react-i18next"

type ComboboxProps = {
    disabled?: boolean;
    options: {
        value: string;
        label: string;
    }[];
    selected: string;
    setSelected: (value: string) => void;
    placeholder: string
}

export const ComboboxWithoutSearch: React.FC<ComboboxProps> = (props) => {
    const { t } = useTranslation()
    
    const { disabled = false, options, selected, setSelected, placeholder = t("common.select") + "..." } = props;
    const [open, setOpen] = React.useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    disabled={disabled}
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full flex justify-between whitespace-nowrap overflow-hidden text-ellipsis"
                >
                    {selected ? t(options.find((option) => option.value === selected)?.label ?? "") : placeholder}
                    <ChevronsUpDown className="opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                <Command>
                    <CommandList>
                        <CommandEmpty>{t("common.notFound")}</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    value={option.value}
                                    onSelect={(currentValue) => {
                                        setSelected(currentValue)
                                        setOpen(false)
                                    }}
                                >
                                    {t(option.label)}
                                    <Check
                                        className={cn(
                                            "ml-auto",
                                            selected === option.value ? "opacity-100" : "opacity-0"
                                        )}
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    )
}
