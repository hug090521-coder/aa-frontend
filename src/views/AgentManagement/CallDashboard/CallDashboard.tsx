import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";

import CallManagementTable from "@/entities/CallManagement/ui/CallManagementTable/CallManagementTable";

import ContentTabManagement, {
  type TabDataType,
} from "@/components/agent-management/ContentTabManagement/ContentTabManagement";
import {
  type FilterManagementType,
} from "@/components/agent-management/FilterManagement/FilterManagement";
import { type UserGroup } from "@/entities/UserGroup/types/user-group";

type CallDashboardProps = {
  groupList: UserGroup[];
  groupSelected?: UserGroup;
  incallListSelected: TCall[];
  onSelectGroup: (groupId: string) => void;
};

export function CallDashboard({
  groupList,
  groupSelected,
  incallListSelected,
  onSelectGroup,
}: CallDashboardProps) {
  const { t } = useTranslation();
  const [filter, setFilter] = useState({
    specialTracking: false,
    status: "all",
  });
  const memoizedIncallList = useMemo(
    () => incallListSelected,
    [incallListSelected]
  );

  // Render JSX
  const CallTable = (
    <CallManagementTable
      newCallList={memoizedIncallList}
      specialTracking={filter.specialTracking}
      groupId={groupSelected?.id}
    />
  );

  // Handle tab
  const tabDataList: TabDataType[] = [
    {
      label: t("agentManagement.allCall"),
      value: "all",
      tabContentNode: CallTable,
    },
    {
      label: t("agentManagement.specialSupervision"),
      value: "special",
      tabContentNode: CallTable,
    },
  ];
  const handleTabChange = (tab: string) => {
    setFilter((prev) => ({
      ...prev,
      specialTracking: tab === "special",
    }));
  };

  // render JSX data
  const filterDataList: FilterManagementType[] = [
    // {
    //   defaultValue: groupSelected?.id || "",
    //   selectTriggerNode: (
    //     <div className="flex items-center gap-1 text-[14px]">
    //       <p className="text-dark-text-secondary">Nhóm:</p>
    //       <p className="text-dark-text-primary">
    //         {groupSelected?.name || t("common.selectGroup")}
    //       </p>
    //     </div>
    //   ),
    //   value: groupSelected?.id || "",
    //   filterList: groupList.map((group) => ({
    //     label: group.name,
    //     value: group.id,
    //   })),
    //   onFilterChange: (value) => onSelectGroup(value),
    // },
  ];

  return (
    <>
      <Helmet>
        <title>{"Quản lý theo cuộc gọi – Agent Assist"}</title>
      </Helmet>
      <div className="px-6 rounded-lg border bg-white h-[calc(100vh-254px)]">
        <ContentTabManagement
          tabData={tabDataList}
          onTabChange={handleTabChange}
        />
      </div>
    </>
  );
}
