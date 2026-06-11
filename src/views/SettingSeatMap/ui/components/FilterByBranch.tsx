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
import { useMemo, useState } from "react";
import { useGetAllBranches } from "../../service/settingSeatMapService";
import useTranslation from "@/utils/hooks/useTranslation";
import { parseAsString, useQueryStates } from "nuqs";
const FilterByBranch = () => {
  const { t } = useTranslation();
  const [isOpenBranch, setIsOpenBranch] = useState(false);
  const [branchParams, setBranchParams] = useQueryStates({
    branch: parseAsString.withDefault(""),
    page: parseAsString.withDefault("1"),
  });
  const [filterBranch, setFilterBranch] = useState("");
  const { data: fetchedBranches } = useGetAllBranches();

  const branches = useMemo(() => {
    return (
      fetchedBranches
        ?.map((b) => b.branch)
        .filter((b) => b.toLowerCase().includes(filterBranch.toLowerCase())) ||
      []
    );
  }, [fetchedBranches, filterBranch]);

  return (
    <Popover open={isOpenBranch} onOpenChange={setIsOpenBranch}>
      <PopoverTrigger asChild className="max-w-[239px]">
        <Button
          variant="outline"
          className="w-full justify-between"
          onClick={() => setIsOpenBranch(true)}
        >
          {t('settingSeatMap.seatMap.branch.label')}: {branchParams.branch || t("common.all")}
          <ChevronDown
            className={`${isOpenBranch ? "rotate-180" : ""} transition-all`}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 min-w-full">
        <Command>
          <CommandInput
            placeholder={t("settingSeatMap.table.filter.branchPlaceholder")}
            value={filterBranch}
            onValueChange={setFilterBranch}
            onFocus={() => setIsOpenBranch(true)}
          />
          <CommandList>
            <CommandEmpty>
              {t("settingSeatMap.seatMap.branch.notFound")}
            </CommandEmpty>
            <CommandGroup>
              {branches.map((b) => (
                <CommandItem
                  key={b}
                  onSelect={(val) => {
                    if (val === "clear") return setBranchParams(null);
                    setBranchParams({ branch: val, page: "1" });
                    setIsOpenBranch(false);
                  }}
                  value={b}
                >
                  {b}
                </CommandItem>
              ))}
              <CommandItem
                onSelect={() => {
                  setBranchParams(null);
                  setIsOpenBranch(false);
                }}
                key={"clear"}
                value={"clear"}
                className="text-[#EF4444] bg-[#EF4444]/5"
              >
                {t("settingSeatMap.table.filter.clear")}
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default FilterByBranch;
