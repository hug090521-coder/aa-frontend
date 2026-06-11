import { useEffect, useState } from "react";
import { type Node, ReactFlow, useNodesState } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useThemeStore } from "@/store/themeStore";
import { cn } from "@/lib/utils";
import PresentCard from "@/entities/PresentationManagement/ui/PresentCard/PresentCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/select";
import useTranslation from "@/utils/hooks/useTranslation";
import { useGetSeatMaps } from "@/entities/PresentationManagement/service/presentationService";
import { CustomBackground } from "@/entities/PresentationManagement/ui/components/CustomBackground";
import { useGetAllBranches } from "@/views/SettingSeatMap/service/settingSeatMapService";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/shadcn/carousel";
import CustomControls from "@/entities/PresentationManagement/ui/components/CustomControls";
import { formatGenesysStatus } from "@/utils/genesysStatus";
import { genesysStatusDataList } from "@/constants/genesys-status.constant";
import { map } from "lodash";
import { useSeatManagementStore } from "@/store/seatManagementStore";
import CarouselSeatMapList from "@/entities/PresentationManagement/ui/components/CarouselSeatMapList";

const nodeTypes = {
  custom: ({ data }: { data: PresentCard }) => (
    <PresentCard
      status={data.status}
      user={data.user}
      extension={data.extension}
      userInCall={data.userInCall}
    />
  ),
};

export const PresentationDashboard = ({
  inCallList,
  newAgentExtension,
  managedAgent,
}: {
  inCallList: TCall[];
  newAgentExtension?: TGenesysNewExtension;
  managedAgent?: User[];
}) => {
  const { t } = useTranslation();
  const [branchSelected, setBranchSelected] = useState("");
  const { data: branches } = useGetAllBranches();
  const { data: seatMaps, refetch: refreshSeatMap } =
    useGetSeatMaps(branchSelected);
  const sideNavCollapse = useThemeStore(
    (state) => state.layout.sideNavCollapse
  );

  const [rawAgentList, setRawAgentList] = useState<User[]>();
  const [nodes, setNodes] = useNodesState<Node>([]);
  const { seatMapIdSelected, setSeatMapIdSelected } =
    useSeatManagementStore.getState();
  const [seatMapSelected, setSeatMapSelected] = useState<
    (SeatMap & { usersByExtension: User[] }) | null
  >(null);

  useEffect(() => {
    if (!seatMaps || !seatMapIdSelected) return;
    setSeatMapSelected(
      seatMaps.find((seat) => seat.id === seatMapIdSelected) || null
    );
  }, [seatMapIdSelected, seatMaps]);

  useEffect(() => {
    if (!managedAgent) return;

    const formattedUsers = map(managedAgent, (user) => {
      const formattedStatus = formatGenesysStatus(
        user.genesysData?.status ?? ""
      );

      return {
        ...user,
        statusGenesys: formatGenesysStatus(user.statusGenesys),
        genesysData: user.genesysData
          ? { ...user.genesysData, status: formattedStatus }
          : { status: formattedStatus, timestamp: Date.now() }, // fallback nếu null
      };
    });

    setRawAgentList(formattedUsers);
  }, [managedAgent]);

  useEffect(() => {
    if (!seatMapSelected || !rawAgentList) {
      setNodes([]);
      return;
    }
    const agentMap = new Map(rawAgentList.map((u) => [u.id, u]));
    const inCallMap = new Map(inCallList.map((c) => [c.agentId, c]));

    const nodes = seatMapSelected.seats.map((seat) => {
      const agentInSeat = seatMapSelected.usersByExtension.find(
        (agent) => agent.extension === seat.extension
      );
      const agentInGroup = agentInSeat
        ? agentMap.get(agentInSeat.id)
        : undefined;
      const agentInCall = agentInGroup
        ? inCallMap.get(agentInGroup.id)
        : undefined;
      const isAnonymous = !agentInGroup;

      // Default node (seat trống hoặc offline)
      let nodeData: any = {
        status: "isBlank",
        extension: seat.extension,
      };
      let nodeId = seat.id!;

      // Nếu seat có user và không offline
      if (
        agentInSeat &&
        formatGenesysStatus(agentInSeat.statusGenesys ?? "") !==
          genesysStatusDataList.offline
      ) {
        const baseUser = isAnonymous ? agentInSeat : agentInGroup!;
        nodeData = {
          status: isAnonymous
            ? "isAnonymous"
            : agentInCall
              ? agentInCall.status
              : "end-call",
          user: baseUser,
          extension: seat.extension,
          userInCall: agentInCall,
        };
        nodeId = baseUser.id;
      }

      return {
        id: nodeId,
        position: { x: seat.x, y: seat.y },
        data: nodeData,
        type: "custom",
      };
    });

    setNodes(nodes);
  }, [inCallList, seatMapSelected, rawAgentList, setNodes]);

  useEffect(() => {
    if (!newAgentExtension) return;

    refreshSeatMap();
  }, [newAgentExtension, refreshSeatMap]);

  return (
    <div
      className={cn(
        `h-[calc(100vh-197px)]`,
        sideNavCollapse ? `w-[calc(100vw-146px)]` : `w-[calc(100vw-360px)]`
      )}
    >
      {seatMapSelected ? (
        <ReactFlow
          nodes={nodes}
          nodeTypes={nodeTypes}
          nodesDraggable={false}
          proOptions={{ hideAttribution: true }}
        >
          <div className="absolute bottom-12 left-8 z-10">
            <CustomControls />
          </div>
          <CustomBackground
            maxX={seatMapSelected.maxX}
            maxY={seatMapSelected.maxY}
          />
        </ReactFlow>
      ) : (
        <div className="h-full flex justify-center items-center font-semibold text-base">
          {t("presentSeatManagement.prompt")}
        </div>
      )}
      <div className="absolute left-8 bottom-[14px] bg-white border border-[#E4E4E7] border-b-0 py-2 px-4 rounded-t-sm w-[144px] overflow-auto">
        <Select
          onValueChange={(value) => {
            if (value === "all") return setBranchSelected("");
            setBranchSelected(value);
          }}
          value={branchSelected}
        >
          <SelectTrigger className="w-full text-[13px] text-blue-primary p-0 bg-white outline-none border-none shadow-none h-fit focus:ring-0">
            <SelectValue
              placeholder={t("presentSeatManagement.selectLocation")}
            />
          </SelectTrigger>
          <SelectContent className="-top-1 right-2">
            {branches &&
              branches.map((b) => (
                <SelectItem key={b.branch} value={b.branch}>
                  {b.branch}
                </SelectItem>
              ))}
            <SelectItem value="all" className="text-[#EF4444] bg-[#EF4444]/5">
              {t("common.all")}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="absolute bottom-[14px] left-60 w-[calc(100%-320px)]">
        {/* {seatMaps && (
          <Carousel
            opts={{
              align: "start",
              loop: false,
            }}
          >
            <CarouselContent className="">
              {seatMaps.map((seatMap) => (
                <CarouselItem key={seatMap.id} className="basis-1/4">
                  <div
                    onClick={() => {
                      setSeatMapSelected(seatMap);
                      setSeatMapIdSelected(seatMap.id);
                    }}
                    className={cn(
                      "flex gap-1 items-center py-2 px-4 rounded-t-sm bg-[#E5E5E6] text-sm font-medium leading-5 border border-[#E4E4E7] border-b-0 cursor-pointer select-none text-nowrap truncate",
                      seatMapSelected?.id === seatMap.id &&
                        "font-normal text-blue-primary bg-white"
                    )}
                  >
                    <div className="cursor-grab">
                      <MdDragIndicator />
                    </div>
                    {`${t("settingSeatMap.seatMap.branch.label")} ${seatMap.branch}_${seatMap.floor}(${seatMap.name}) - ${seatMap.usersByExtension.length}CM`}
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="rounded-lg" />
            <CarouselNext className="rounded-lg" />
          </Carousel>
        )} */}
        {seatMaps && seatMaps.length > 0 && (
          <CarouselSeatMapList
            seatMapIdSelected={seatMapSelected?.id}
            seatMaps={seatMaps}
            setSeatMapSelected={setSeatMapSelected}
          />
        )}
      </div>
    </div>
  );
};
