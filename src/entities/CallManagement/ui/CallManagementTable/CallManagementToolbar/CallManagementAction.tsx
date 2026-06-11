import type { Table } from "@tanstack/react-table";
import CallManagementSearch from "./CallManagementSearch";

type CallManagementActionProps = {
  table: Table<any>;
};

function CallManagementAction({table}: CallManagementActionProps) {
  return (
    <div className="flex items-center gap-2 h-8">
      {/* <CallManagementFilter /> */}
      <CallManagementSearch />
    </div>
  );
}

export default CallManagementAction;
