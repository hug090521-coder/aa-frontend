import { DataTable } from "@/components/template/DataTable/DataTable";
import { useCallManagementTable } from "../../lib/useCallManagementTable";
import CallManagementToolbar from "./CallManagementToolbar";
import CallManagementAction from "./CallManagementToolbar/CallManagementAction";
import { useEffect } from "react";

type CallManagementTableProps = {
  newCallList: TCall[];
  specialTracking: boolean;
  groupId?: string;
};

function CallManagementTable({
  newCallList,
  specialTracking,
  groupId,
}: CallManagementTableProps) {
  const { table, filterFields, isLoading, refetch } = useCallManagementTable(
    specialTracking,
    groupId
  );

  useEffect(() => {
    if (!groupId) return;

    refetch();
  }, [newCallList.length, groupId, refetch]);

  return (
    <>
      <DataTable table={table} loading={isLoading}>
        <CallManagementToolbar table={table} filterFields={filterFields}>
          <CallManagementAction table={table} />
        </CallManagementToolbar>
      </DataTable>
    </>
  );
}

export default CallManagementTable;
