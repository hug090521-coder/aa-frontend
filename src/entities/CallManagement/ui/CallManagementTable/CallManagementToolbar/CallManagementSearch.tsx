import { Input } from "@/components/shadcn/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import useDebounce from "@/hooks/use-debounce";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuChevronDown, LuChevronUp } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";

function CallManagementSearch() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const searchType = "Tư vấn viên";
  const [openDropdown, setOpenDropdown] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchTerm = useDebounce(searchTerm, 700);

  const handleSearch = (debouncedValue: string) => {
    const searchParams = new URLSearchParams(location.search);
    
    if (debouncedValue) {
      searchParams.set("agentName", debouncedValue);
    } else {
      searchParams.delete("agentName");
    }

    navigate(`${location.pathname}?${searchParams.toString()}`);
  };

  useEffect(() => {
    handleSearch(debouncedSearchTerm);
  }, [debouncedSearchTerm]);

  return (
    <div className="flex items-center h-full border rounded-md bg-white">
      <Popover open={openDropdown} onOpenChange={setOpenDropdown}>
        <PopoverTrigger asChild>
          <div className="h-full flex items-center justify-between gap-2 w-[200px] px-4 hover:cursor-pointer hover:bg-gray-50 transition-all">
            <p className="text-dark-text-primary text-[13px]">
              {t("agentManagement.callListTable.filter.searchBy", {
                field: searchType,
              })}
            </p>
            <div className="">
              {openDropdown ? (
                <LuChevronUp className="w-4 h-4" />
              ) : (
                <LuChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>
        </PopoverTrigger>
        <PopoverContent className="w-[--radix-popover-trigger-width]"></PopoverContent>
      </Popover>
      <div className="border-l h-full">
        <Input
          placeholder={t("agentManagement.callListTable.filter.searchBy", {
            field: searchType,
          })}
          className="border-none h-full w-[350px] focus-visible:ring-0 placeholder:text-[13px] placeholder:text-dark-text-secondary"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
    </div>
  );
}

export default CallManagementSearch;
