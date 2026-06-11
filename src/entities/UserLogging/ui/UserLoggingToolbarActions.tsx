import { type Table } from "@tanstack/react-table";
import { DatePickerRange } from "@/components/shadcn/date-picker-range";
import type { Log } from "../types";
import { Tooltip } from "@/components/ui";
import { Button } from "@/components/shadcn/button";
import { CiImport } from "react-icons/ci";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useCurrentUser } from "@/entities/User/service/userService";
import { exportUserLogging } from "../service/userLoggingService";
import { useTranslation } from "react-i18next";

interface UserLoggingToolbarActionsProps {
  table: Table<Log>;
}

export function UserLoggingToolbarActions({
  table,
}: UserLoggingToolbarActionsProps) {
  const { t, i18n } = useTranslation();
    const { data: userData } = useCurrentUser();
  const [isLoadingExport, setIsLoadingExport] = useState(false);
  const rows = table.getRowModel().rows;

  // const hasExportCallHistoryPermission = hasPermission(
  //   PermissionCode.EXPORT_CALL_LIST
  // );

  const handleExport = async () => {
    setIsLoadingExport(true);
    await exportUserLogging(userData?.email ?? "", i18n.language)
    setIsLoadingExport(false);
  };

  return (
    <div className="flex items-center gap-2">
      <Tooltip title={t("user.tooltipExport")} className="text-xs">
        <Button
          variant={"outline"}
          size={"sm"}
          className="text-black"
          onClick={handleExport}
          disabled={isLoadingExport || !(rows.length > 0)}
        >
          <CiImport />
          {t("user.exportUserLoggings")}
          {isLoadingExport && <Loader2 className="animate-spin" />}
        </Button>
      </Tooltip>
      <DatePickerRange placeholder={t("common.datePickerRangePlaceholder")} />
    </div>
  );
}
