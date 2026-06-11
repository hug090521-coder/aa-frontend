import { Button } from "@/components/shadcn/button";
import useTranslation from "@/utils/hooks/useTranslation";
import { applyNodeChanges, ReactFlow, useNodesState } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { ArrowLeft } from "lucide-react";
import { useCallback, useEffect } from "react";
import { FormProvider } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { SettingBackground } from "./SettingBackground";
import { OverlayAdd } from "./OverlayAdd";
import Seat from "./Seat";
import SettingSeatMapInput from "./SettingSeatMapInput";
import {
  useCreateSeatMap,
  useUpdateSeatMap,
} from "../../service/settingSeatMapService";
import { Notification, toast } from "@/components/ui";
import { useQueryClient } from "@tanstack/react-query";
import { GAP, GRID_HEIGHT, GRID_WIDTH } from "@/components/ui/utils/constants";
import { useDebouncedValue } from "../../lib/useDebouncedValue";
import useSeatMap from "../../lib/useSeatMap";

const nodeTypes = {
  custom: ({
    data,
    id,
  }: {
    data: { seatId: string; extension: string; isError?: boolean };
    id: string;
  }) => (
    <Seat
      seatId={data.seatId}
      id={id}
      extension={data.extension}
      isError={data.isError}
    />
  ),
};
interface SettingSeatMapProp {
  onBack: () => void;
  seatMapSelected: SeatMap | undefined;
}

const SettingSeatMap = ({ onBack, seatMapSelected }: SettingSeatMapProp) => {
  const { t } = useTranslation();
  const [nodes, setNodes] = useNodesState<SeatNode & { type: string }>([]);
  const { methods, defaultValues } = useSeatMap();

  const {
    reset,
    setValue,
    getValues,
    watch,
    handleSubmit,
    setError,
    formState: { errors },
  } = methods;
  const queryClient = useQueryClient();

  const handleSeatMapError = (error: any) => {
    const dataErrors = error?.response.errors[0].data;
    setError("root", {
      message: t(`errors.${error?.response.errors[0].code}`, {
        branch: dataErrors?.branch,
        floor: dataErrors?.floor,
        name: dataErrors?.name,
      }),
    });
    setNodes((nodes) =>
      nodes.map((node) => {
        if (
          node.data.extension &&
          dataErrors?.existingCodes?.includes(node.data.extension)
        ) {
          return {
            ...node,
            data: { ...node.data, isError: true },
          };
        }
        return node;
      })
    );
  };

  const { mutate } = useCreateSeatMap({
    onSuccess: () => {
      toast.push(
        <Notification 
        // title={t('common.addSuccess')} 
        type={"success"}>
          {t("settingSeatMap.notification.createdSuccess")}
        </Notification>
      );
      queryClient.invalidateQueries({ queryKey: ["seatMapsByPage"] });
      queryClient.invalidateQueries({ queryKey: ["allFloors"] });
      queryClient.invalidateQueries({ queryKey: ["allBranches"] });
      queryClient.invalidateQueries({ queryKey: ["allSeatMaps"] });
      reset(defaultValues);
      onBack();
    },
    onError: handleSeatMapError,
  });

  const { mutate: mutateUpdate } = useUpdateSeatMap({
    onSuccess: () => {
      toast.push(
        <Notification 
        // title={t('common.updateSuccess')} 
        type={"success"}>
          {t("settingSeatMap.notification.updatedSuccess")}
        </Notification>
      );
      queryClient.invalidateQueries({ queryKey: ["seatMapsByPage"] });
      queryClient.invalidateQueries({ queryKey: ["allSeatMaps"] });
      reset(defaultValues);
      onBack();
    },
    onError: handleSeatMapError,
  });

  const debouncedMapX = useDebouncedValue(watch("maxX"), 500);
  const debouncedMapY = useDebouncedValue(watch("maxY"), 500);

  useEffect(() => {
    if (seatMapSelected) {
      reset({
        name: seatMapSelected.name,
        floor: seatMapSelected.floor,
        branch: seatMapSelected.branch,
        maxX: seatMapSelected.maxX,
        maxY: seatMapSelected.maxY,
      });

      const newNodes = seatMapSelected.seats.map((seat) => ({
        id: seat.id || uuidv4(),
        position: {
          x: seat.x,
          y: seat.y,
        },
        data: {
          seatId: seat.code,
          extension: seat.extension,
        },
        type: "custom",
      }));
      setNodes(newNodes);
    }
  }, [seatMapSelected, setValue, setNodes, reset]);

  const onSubmit = (seatMap: SeatMapForm) => {
    const seatIds = nodes.flatMap((node) => node.data.seatId);
    const extensions = nodes.flatMap((node) => node.data.extension);
    if (seatIds.includes("") || extensions.includes("")) {
      return toast.push(
        <Notification 
        // title={t('common.error')} 
        type={"danger"}>
         {t('settingSeatMap.seatMap.dialog.layoutEdit.requiredMessage')}
        </Notification>
      );
    }
    const data: Partial<SeatMap> = {
      maxX: seatMap.maxX,
      maxY: seatMap.maxY,
      seats: nodes.map((node) => ({
        x: node.position.x,
        y: node.position.y,
        code: String(node.data.seatId),
        extension: String(node.data.extension),
      })),
      name: seatMap.name.trim(),
      branch: seatMap.branch,
      floor: seatMap.floor,
    };
    if (seatMapSelected) {
      mutateUpdate({ ...data, id: seatMapSelected.id });
    } else {
      mutate(data);
    }
  };

  const onNodesChangeCustom = useCallback(
    (changes: any) => {
      const updatedNodes = applyNodeChanges(changes, nodes);

      // Kiểm tra trùng vị trí
      const positionSet = new Set();
      for (const node of updatedNodes) {
        const posKey = `${node.position.x}-${node.position.y}`;
        if (positionSet.has(posKey)) {
          // Nếu vị trí đã tồn tại, không cập nhật trạng thái
          return;
        }
        positionSet.add(posKey);
      }

      setNodes(updatedNodes);
    },
    [nodes, setNodes]
  );

  const handleAddNode = (position: { x: number; y: number }) => {
    // Giới hạn ngang dọc
    if (getValues("maxY") === null || getValues("maxX") === null) return;
    const maxX = getValues("maxY") * GRID_WIDTH - GAP;
    const maxY = getValues("maxX") * GRID_HEIGHT - GAP;
    if (
      position.x < 0 ||
      position.y < 0 ||
      position.x > maxX ||
      position.y > maxY
    ) {
      return;
    }

    const newNode = {
      id: uuidv4(),
      position: { x: position.x, y: position.y },
      data: {
        seatId: "",
        extension: "",
      },
      type: "custom",
    };
    setNodes((nds) => [...nds, newNode]);
  };
  return (
    <FormProvider {...methods}>
      <div className="text-black flex flex-col gap-4 text-[13px] h-full">
        <div className="flex gap-4 items-center border-b border-[#E4E4E7] -mx-4 pb-4 px-4">
          <div className="cursor-pointer" onClick={onBack}>
            <ArrowLeft size={16} />
          </div>
          <span className="font-semibold">
            {seatMapSelected ? t('settingSeatMap.seatMap.editTable') : t("settingSeatMap.seatMap.createTable")}
          </span>
        </div>
        <SettingSeatMapInput
          seatMapSelected={seatMapSelected}
          nodes={nodes}
          setNodes={setNodes}
        />
        {!!debouncedMapX && !!debouncedMapY && (
          <div className="h-full">
            <ReactFlow
              key={`${debouncedMapX}-${debouncedMapY}`}
              nodes={nodes}
              nodeTypes={nodeTypes}
              onNodesChange={onNodesChangeCustom}
              snapToGrid={true}
              snapGrid={[GRID_WIDTH, GRID_HEIGHT]}
              nodeExtent={[
                [0, 0],
                [
                  debouncedMapY * GRID_WIDTH - GAP,
                  debouncedMapX * GRID_HEIGHT - GAP,
                ],
              ]}
              proOptions={{ hideAttribution: true }}
            >
              <SettingBackground maxX={debouncedMapX} maxY={debouncedMapY} />
              <OverlayAdd
                maxX={debouncedMapX}
                maxY={debouncedMapY}
                nodes={nodes}
                addNode={handleAddNode}
              />
            </ReactFlow>
          </div>
        )}
        {!!debouncedMapX && !!debouncedMapY && (
          <div>
            <div className="flex gap-2 border-t border-[#E4E4E7] -mx-4 px-4 pt-4">
              <Button variant="primary" onClick={handleSubmit(onSubmit)}>
                {seatMapSelected
                  ? `${t("settingSeatMap.seatMap.btnUpdate")}`
                  : `${t("settingSeatMap.seatMap.btnAdd")}`}
              </Button>
              <Button variant="outline" onClick={onBack}>
                {t("settingSeatMap.seatMap.btnCancel")}
              </Button>
            </div>
            {errors.root && (
              <p className="mt-2 text-xs text-error" dangerouslySetInnerHTML={{__html: errors.root.message || ''}}/>
            )}
          </div>
        )}
      </div>
    </FormProvider>
  );
};

export default SettingSeatMap;
