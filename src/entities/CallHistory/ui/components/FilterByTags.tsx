import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/shadcn/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { Button } from "@/components/shadcn/button";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import useTranslation from "@/utils/hooks/useTranslation";
import { Checkbox } from "@/components/shadcn/checkbox";
import { Label } from "@/components/shadcn/label";
import { useQuery } from "@tanstack/react-query";
import { tagService } from "@/entities/Tag/service/tagService";
import type { Tag } from "@/entities/Tag/types";

interface FilterByTagsProps {
  setFilterCallByTags: React.Dispatch<React.SetStateAction<string[]>>;
  filterCallByTags: string[];
}

const FilterByTags = ({
  setFilterCallByTags,
  filterCallByTags,
}: FilterByTagsProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [filterTerm, setFilterTerm] = useState("");

  // Fetch all tags from the system
  const { data: tagsData, isLoading } = useQuery({
    queryKey: ["all-tags"],
    queryFn: () => tagService.getTags(1, 1000), // Get a large number to get all tags
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
  });

  const allTags = tagsData?.results || [];

  // Filter tags based on search term
  const filteredTags = allTags.filter((tag: Tag) =>
    tag.name.toLowerCase().includes(filterTerm.toLowerCase())
  );

  const handleCheckedChange = (tagName: string, checked: boolean) => {
    if (checked) {
      setFilterCallByTags((prev) => [...prev, tagName]);
    } else {
      setFilterCallByTags((prev) => prev.filter((name) => name !== tagName));
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild className="w-full">
        <Button
          variant="outline"
          className="w-full justify-between"
          onClick={() => setIsOpen(true)}
        >
          {`${filterCallByTags.length} ${t("callHistory.callHistoryTable.tag.option")}`}
          <ChevronDown
            className={`${isOpen ? "rotate-180" : ""} transition-all`}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 min-w-full">
        <Command>
          <CommandInput
            placeholder={t("callHistory.callHistoryTable.tag.placeholder")}
            value={filterTerm}
            onValueChange={setFilterTerm}
            onFocus={() => setIsOpen(true)}
          />
          <CommandList>
            <CommandEmpty>
              {isLoading ? "Loading..." : t("common.noData")}
            </CommandEmpty>
            <CommandGroup>
              {filteredTags.map((tag: Tag) => (
                <CommandItem
                  className="flex items-center gap-3"
                  key={tag.id}
                  value={tag.name}
                >
                  <Checkbox
                    id={tag.id}
                    checked={filterCallByTags.includes(tag.name)}
                    onCheckedChange={(checked: boolean) =>
                      handleCheckedChange(tag.name, checked)
                    }
                  />
                  <Label htmlFor={tag.id}>{tag.name}</Label>
                </CommandItem>
              ))}
              {filteredTags.length > 0 && (
                <CommandItem
                  onSelect={() => {
                    setFilterCallByTags([]);
                  }}
                  key={"clear"}
                  value={"clear"}
                  className="text-[#EF4444] bg-[#EF4444]/5"
                >
                  {t("callHistory.callHistoryTable.filter.clear")}
                </CommandItem>
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default FilterByTags;
