import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/shadcn/button";
import { Label } from "@/components/shadcn/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import { FiRefreshCw } from "react-icons/fi";
import { DateTimePicker24h } from "./components/DateTimePicker24h";
import FilterByTeam from "./components/FilterByTeam";
import FilterByTags from "./components/FilterByTags";
import type { Table } from "@tanstack/react-table";
import useTranslation from "@/utils/hooks/useTranslation";

type Props<TData> = {
  children: React.ReactNode;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  table: Table<TData>;
};

function CallHistoryFilterPopover<TData>({
  children,
  open,
  onOpenChange,
  table,
}: Props<TData>) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [fromDate, setFromDate] = useState<Date>();
  const [toDate, setToDate] = useState<Date>();
  const [filterCallByTeamId, setFilterCallByTeamId] = useState<string | null>(
    null
  );
  const [filterCallByTags, setFilterCallByTags] = useState<string[]>([]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);

    const fromTs = params.get("from");
    const toTs = params.get("to");
    if (fromTs) setFromDate(new Date(Number(fromTs)));
    if (toTs) setToDate(new Date(Number(toTs)));

    const tid = params.get("teamId");
    if (tid) setFilterCallByTeamId(tid);

    // tags
    const selectedTags = params.getAll("tags");
    setFilterCallByTags(selectedTags);
  }, [location.search]);

  const handleResetFilter = () => {
    setFromDate(undefined);
    setToDate(undefined);
    setFilterCallByTeamId(null);
    setFilterCallByTags([]);
  };

  const handleApplyFilter = () => {
    const filters = table.getState().columnFilters;
    const prevFilters = filters.map(query => `${query.id}=${query.value}`).join('&')
    const params = new URLSearchParams(`?${prevFilters}`);
    table.resetPageIndex();
    if (fromDate) {
      params.set("from", fromDate.getTime().toString());
    } else {
      params.delete("from");
    }

    if (toDate) {
      params.set("to", toDate.getTime().toString());
    } else {
      params.delete("to");
    }

    if (filterCallByTeamId) {
      params.set("teamId", filterCallByTeamId);
    } else {
      params.delete("teamId");
    }

    params.delete("tags");
    filterCallByTags.forEach((tag) => {
      params.append("tags", tag);
    });

    navigate(
      { pathname: location.pathname, search: params.toString() },
      { replace: true }
    );
    onOpenChange(false);
  };
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent className="w-80">
        <div className="flex items-center justify-between pb-2 border-b">
          <h3 className="text-[13px] font-semibold">
            {t("agentManagement.callListTable.filter.label")}
          </h3>
          <Button
            variant={"ghost"}
            className="font-normal text-[13px] text-blue-primary space-x-1"
            onClick={handleResetFilter}
          >
            <FiRefreshCw className="size-4" />
            <span className="ml-2">
              {t("callHistory.callHistoryTable.filter.resetFilter")}
            </span>
          </Button>
        </div>
        <div className="space-y-4 py-3 border-b">
          <div className="space-y-2">
            <Label className="text-[13px] font-medium text-dark-text-primary">
              {t("callHistory.callHistoryTable.filter.timePeriod")}
            </Label>
            <div className="space-y-2">
              <div className="space-y-1">
                <Label className="text-[13px] font-normal text-dark-text-secondary">
                  {t("callHistory.callHistoryTable.filter.from")}
                </Label>
                <DateTimePicker24h
                  date={fromDate}
                  onChange={setFromDate}
                  maxDate={toDate}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-[13px] font-normal text-dark-text-secondary">
                  {t("callHistory.callHistoryTable.filter.to")}
                </Label>
                <DateTimePicker24h
                  date={toDate}
                  onChange={setToDate}
                  minDate={fromDate}
                  type="to"
                />
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-[13px] font-medium text-dark-text-primary">
              {t("seatingManagement.group")}
            </Label>
            <FilterByTeam
              setFilterCallByTeamId={setFilterCallByTeamId}
              filterCallByTeamId={filterCallByTeamId}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label className="text-[13px] font-medium text-dark-text-primary">
              {t("callHistory.callHistoryTable.filter.tag")}
            </Label>
            <FilterByTags
              setFilterCallByTags={setFilterCallByTags}
              filterCallByTags={filterCallByTags}
            />
          </div>
        </div>
        <div className="flex items-center justify-end pt-4">
          <Button
            variant="outline"
            className="text-dark-text-secondary border-gray-300 mr-2"
            onClick={() => {
              onOpenChange(false);
            }}
          >
            {t("callHistory.callHistoryTable.filter.btnCancel")}
          </Button>
          <Button
            variant="primary"
            className="bg-blue-primary"
            onClick={handleApplyFilter}
          >
            {t("callHistory.callHistoryTable.filter.apply")}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

export default CallHistoryFilterPopover;
