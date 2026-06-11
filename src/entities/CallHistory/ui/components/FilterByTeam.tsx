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
import useTranslation from "@/utils/hooks/useTranslation";
import { useGroupsInCallHistory } from "../../service/callHistoryService";

interface FilterByTeamProps {
  setFilterCallByTeamId: React.Dispatch<React.SetStateAction<string | null>>;
  filterCallByTeamId: string | null;
}

const FilterByTeam = ({
  setFilterCallByTeamId,
  filterCallByTeamId,
}: FilterByTeamProps) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [filterTeam, setFilterTeam] = useState("");
  // const { data: groupManagementListData = [], isLoading } =
  //   useUserGroupByUser();
  const { data: groupsInAllCall = [], isLoading } = useGroupsInCallHistory();
  const teams = useMemo(
    () =>
      groupsInAllCall.filter((team) =>
        team.name.toLowerCase().includes(filterTeam.toLowerCase())
      ),
    [groupsInAllCall, filterTeam]
  );
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild className="w-full" disabled={isLoading}>
        <Button
          variant="outline"
          className="w-full justify-between"
          onClick={() => setIsOpen(true)}
        >
          {teams.find((team) => team.id === filterCallByTeamId)?.name ||
            t("common.all")}
          <ChevronDown
            className={`${isOpen ? "rotate-180" : ""} transition-all`}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0 min-w-full">
        <Command>
          <CommandInput
            placeholder={t("callHistory.callHistoryTable.filter.group")}
            value={filterTeam}
            onValueChange={setFilterTeam}
            onFocus={() => setIsOpen(true)}
          />
          <CommandList>
            <CommandEmpty>{t("common.noData")}</CommandEmpty>
            <CommandGroup>
              {teams.map((t) => (
                <CommandItem
                  key={t.id}
                  value={t.name}
                  onSelect={(val) => {
                    if (val === "clear") return setFilterCallByTeamId(null);
                    const selectedTeam = teams.find((t) => t.name === val);
                    setFilterCallByTeamId(selectedTeam?.id || "");
                    setIsOpen(false);
                  }}
                >
                  {t.name}
                </CommandItem>
              ))}
              <CommandItem
                onSelect={() => setFilterCallByTeamId(null)}
                key={"clear"}
                value={"clear"}
                className="text-[#EF4444] bg-[#EF4444]/5"
              >
                {t("callHistory.callHistoryTable.filter.clear")}
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default FilterByTeam;
