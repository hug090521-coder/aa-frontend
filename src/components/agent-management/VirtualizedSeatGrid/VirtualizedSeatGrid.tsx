import { memo, useMemo } from "react";
import { Grid } from "react-window";
import { SeatCard } from "@/entities/SeatingManagement/ui/SeatCard";

type VirtualizedSeatGridProps = {
  users: User[];
  callStatuses: TCurrentCallStatus[];
  userOnlineStatusList: string[];
  columns: number;
  containerHeight: number;
  containerWidth: number;
  onOpenDetails: (agentId: string, isSpecialTracking: boolean) => void;
};

const CARD_HEIGHT = 350;
const CARD_GAP = 8;

function VirtualizedSeatGridComponent({
  users,
  callStatuses,
  userOnlineStatusList,
  columns,
  containerHeight,
  containerWidth,
  onOpenDetails,
}: VirtualizedSeatGridProps) {
  const rowCount = Math.ceil(users.length / columns);
  const columnWidth = (containerWidth - CARD_GAP / 2) / columns;

  const callStatusMap = useMemo(
    () => new Map(callStatuses.map((status) => [status.agentId, status])),
    [callStatuses]
  );

  const onlineSet = useMemo(
    () => new Set(userOnlineStatusList),
    [userOnlineStatusList]
  );

  return (
    <Grid
      columnCount={columns}
      columnWidth={columnWidth}
      defaultHeight={containerHeight}
      defaultWidth={containerWidth}
      rowCount={rowCount}
      rowHeight={CARD_HEIGHT + CARD_GAP}
      style={{ overflowY: "auto" }}
      cellComponent={({ columnIndex, rowIndex, style }) => {
        const index = rowIndex * columns + columnIndex;
        if (index >= users.length) return <div style={style} />;

        const agentData = users[index];
        const callStatus = callStatusMap.get(agentData.id);
        const isAgentOnline = onlineSet.has(agentData.id);

        return (
          <div
            style={{
              ...style,
              padding: `${CARD_GAP / 2}px`,
            }}
          >
            <SeatCard
              agentData={agentData}
              className={`w-full h-[${CARD_HEIGHT}px]`}
              callStatus={callStatus}
              genesysStatus={agentData?.statusGenesys}
              isAgentOnline={isAgentOnline}
              onOpenDetails={onOpenDetails}
            />
          </div>
        );
      }}
      cellProps={{}}
    />
  );
}

export const VirtualizedSeatGrid = memo(
  VirtualizedSeatGridComponent,
  (prev, next) => {
    // Check primitive values
    if (
      prev.columns !== next.columns ||
      prev.containerHeight !== next.containerHeight ||
      prev.containerWidth !== next.containerWidth
    ) {
      return false;
    }

    // Check array lengths first (fast check)
    if (
      prev.users.length !== next.users.length ||
      prev.callStatuses.length !== next.callStatuses.length ||
      prev.userOnlineStatusList.length !== next.userOnlineStatusList.length
    ) {
      return false;
    }

    // Reference equality check (most common case)
    if (
      prev.users === next.users &&
      prev.callStatuses === next.callStatuses &&
      prev.userOnlineStatusList === next.userOnlineStatusList
    ) {
      return true;
    }

    return false;
  }
);
