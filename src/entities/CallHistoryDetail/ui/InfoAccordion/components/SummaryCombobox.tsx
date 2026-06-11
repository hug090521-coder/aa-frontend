import { type FC, useState } from "react"
import { Check } from "lucide-react"
import { IoChevronDown } from "react-icons/io5";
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
    className?: string;
    options: {
        value: string;
        label: string;
    }[];
    selected: string;
    setSelected: (value: string) => void;
    placeholder: string
}

export const SummaryCombobox: FC<ComboboxProps> = (props) => {
    const { t } = useTranslation()

    const { className = "", options, selected, setSelected, placeholder = t("common.select") + "..." } = props;
    const [open, setOpen] = useState(false)

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="link"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(className, "w-fit flex justify-between truncate text-blue-600 font-medium py-0 px-2 pl-1")}
                >
                    <span className="truncate">
                        {selected ? t(options.find((option) => option.value === selected)?.label ?? "") : placeholder}
                    </span>
                    <IoChevronDown className="font-normal text-black" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Command>
                    <CommandList>
                        <CommandEmpty>{t("common.notFound")}</CommandEmpty>
                        <CommandGroup>
                            {options.map((option) => (
                                <CommandItem
                                    key={option.value}
                                    value={option.value}
                                    onSelect={(currentValue) => {
                                        setSelected(currentValue === selected ? "" : currentValue)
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
};