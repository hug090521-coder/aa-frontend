import useTranslation from "@/utils/hooks/useTranslation";
import { Input } from "@/components/shadcn/input";
import { Label } from "@/components/shadcn/label";
import { useEffect, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

import { TfiControlPause } from "react-icons/tfi";
import { MdClose } from "react-icons/md";

import { Button } from "@/components/shadcn/button";
import PrefixInput from "@/components/template/PrefixInput/PrefixInput";


import { Controller, useFormContext } from "react-hook-form";
import { ChevronDown, Plus, X } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/shadcn/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/popover";
import AdditionalBranchFloorDialog from "./AdditionalBranchFloorDialog";
import _ from "lodash";

import { GAP, GRID_WIDTH } from "@/components/ui/utils/constants";
import type { Node } from "@xyflow/react";
import {
  useGetAllBranches,
  useGetAllFloors,
} from "../../service/settingSeatMapService";
import ConfirmLayoutDialog from "./ConfirmLayoutDialog";
import EditLayoutDialog from "./EditLayoutDialog";
interface SettingSeatMapInputProps {
  seatMapSelected: SeatMap | undefined;
  nodes: Node[];
  setNodes: Dispatch<SetStateAction<SeatNode[]>>;
}

const SettingSeatMapInput = ({
  seatMapSelected,
  nodes,
  setNodes,
}: SettingSeatMapInputProps) => {
  const { t } = useTranslation();
  const { control, setValue, getValues } =
    useFormContext<SeatMapForm>();
  const [keepNodes, setKeepNodes] = useState<SeatNode[]>([]);
  const [eraseNodes, setEraseNodes] = useState<SeatNode[]>([]);
  const { data: fetchedBranches } = useGetAllBranches();
  const { data: fetchedFloors } = useGetAllFloors();
  const [isOpenEditLayout, setIsOpenEditLayout] = useState(false);
  const [isOpenBranchConfirm, setIsOpenBranchConfirm] = useState(false);
  const [addFiled, setAddFiled] = useState<"branch" | "floor" | null>(null);
  const [isOpenBranch, setIsOpenBranch] = useState(false);
  const [isOpenFloor, setIsOpenFloor] = useState(false);
  const [filterBranch, setFilterBranch] = useState("");
  const [filterFloor, setFilterFloor] = useState("");
  const [branches, setBranches] = useState<string[]>([]);
  const [floors, setFloors] = useState<string[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [inputEditLayout, setInputEditLayout] = useState<Pick<
    SeatMap,
    "maxX" | "maxY"
  > | null>(null);
  useEffect(() => {
    setBranches([
      t("settingSeatMap.seatMap.branch.location.kanayama"),
      t("settingSeatMap.seatMap.branch.location.nisshin"),
      t("settingSeatMap.seatMap.branch.location.other"),
    ]);
  }, [t]);

  useEffect(() => {
    const branches =
      fetchedBranches
        ?.map((b) => b.branch)
        .filter((b) => b.toLowerCase().includes(filterBranch.toLowerCase())) ||
      [];
    setBranches((prev) => {
      const uniqueBranches = new Set([...prev, ...branches]);
      return Array.from(uniqueBranches);
    });
  }, [fetchedBranches, filterBranch, t]);

  useEffect(() => {
    const floors =
      fetchedFloors
        ?.map((f) => f.floor)
        .filter((f) => f.toLowerCase().includes(filterFloor.toLowerCase())) ||
      [];
    setFloors(floors);
  }, [fetchedFloors, filterFloor]);

  const handleAddBranchFloor = (input: string) => {
    if (addFiled === "branch") {
      setBranches([...branches, input]);
    } else {
      setFloors([...floors, input]);
    }
    setDialogOpen(false);
  };

  const handleLayoutEdit = (maxX: number, maxY: number) => {
    const mapY = maxY * GRID_WIDTH - GAP;
    const mapX = maxX * GRID_WIDTH - GAP;
    const [keepNodes, erasedNodes] = _.partition(nodes, (node) => {
      const { x, y } = node.position;
      return x >= 0 && y >= 0 && x <= mapY && y <= mapX;
    });
    if (!_.isEmpty(erasedNodes)) {
      setEraseNodes(erasedNodes);
      setKeepNodes(keepNodes);
      setIsOpenEditLayout(false);
      setIsOpenBranchConfirm(true);
      setInputEditLayout({ maxX, maxY });
    } else {
      setValue("maxY", maxY);
      setValue("maxX", maxX);
      setIsOpenEditLayout(false);
    }
  };
  return (
    <div
      className={`h-[62px] text-black grid gap-2 ${seatMapSelected ? "grid-cols-8" : "grid-cols-9"}`}
    >
      <div className="col-span-3">
        <Label htmlFor="layout" className="text-[13px] font-semibold">
          {t("settingSeatMap.seatMap.layout.label")}
        </Label>
        <Controller
          control={control}
          name="name"
          render={({ field, fieldState }) => (
            <>
              <Input
                {...field}
                type="text"
                id="layout"
                placeholder={t("settingSeatMap.seatMap.layout.placeholder")}
                className="bg-white w-full"
              />
              {fieldState.error && (
                <p className="mt-2 text-xs text-error">
                  {fieldState.error?.message}
                </p>
              )}
            </>
          )}
        />
      </div>
      <div className="col-span-2">
        <Label htmlFor="layout" className="text-[13px] font-semibold">
          {t("settingSeatMap.seatMap.branch.label")}
        </Label>
        <Controller
          control={control}
          name="branch"
          render={({ field: { value, onChange }, fieldState }) => {
            const selectedLabel =
              branches.find((b) => b === value) ||
              t("settingSeatMap.seatMap.branch.placeholder");

            return (
              <>
                <Popover open={isOpenBranch} onOpenChange={setIsOpenBranch}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-between"
                      onClick={() => setIsOpenBranch(true)}
                    >
                      {selectedLabel}
                      <ChevronDown
                        className={`${isOpenBranch ? "rotate-180" : ""} transition-all`}
                      />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="p-0 min-w-full">
                    <Command>
                      <CommandInput
                        placeholder={t(
                          "settingSeatMap.seatMap.branch.placeholder"
                        )}
                        value={filterBranch}
                        onValueChange={setFilterBranch}
                        onFocus={() => setIsOpenBranch(true)}
                      />
                      <CommandEmpty>
                        {t("settingSeatMap.seatMap.branch.notFound")}
                      </CommandEmpty>
                      <CommandGroup>
                        <div className="max-h-80 overflow-auto">
                          {branches.map((b) => (
                            <CommandItem
                              key={b}
                              onSelect={(val) => {
                                onChange(val);
                                setIsOpenBranch(false);
                              }}
                              value={b}
                            >
                              {b}
                            </CommandItem>
                          ))}
                        </div>
                        <CommandItem
                          className="mt-1 border-t text-blue-primary"
                          onSelect={() => {
                            setDialogOpen(true);
                            setAddFiled("branch");
                          }}
                          value={""}
                        >
                          <Plus className="mr-2 h-4 w-4" />
                          {t("settingSeatMap.seatMap.branch.addNew")}
                        </CommandItem>
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
                {fieldState.error && (
                  <p className="mt-2 text-xs text-error">
                    {fieldState.error?.message}
                  </p>
                )}
              </>
            );
          }}
        />
      </div>
      <div className="col-span-2">
        <Label htmlFor="floor" className="text-[13px] font-semibold">
          {t("settingSeatMap.seatMap.floor.label")}
        </Label>
        <Controller
          control={control}
          name="floor"
          render={({ field: { value, onChange }, fieldState }) => {
            const selectedLabel =
              floors.find((f) => f === value) ||
              t("settingSeatMap.seatMap.floor.placeholder");

            return (
              <>
                <Popover open={isOpenFloor} onOpenChange={setIsOpenFloor}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-between"
                      onClick={() => setIsOpenFloor(true)}
                    >
                      {selectedLabel}
                      <ChevronDown
                        className={`${isOpenFloor ? "rotate-180" : ""} transition-all`}
                      />
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent className="p-0 min-w-full">
                    <Command>
                      <CommandInput
                        placeholder={t(
                          "settingSeatMap.seatMap.floor.placeholder"
                        )}
                        value={filterFloor}
                        onValueChange={setFilterFloor}
                        onFocus={() => setIsOpenFloor(true)}
                      />
                      <CommandEmpty>
                        {t("settingSeatMap.seatMap.floor.notFound")}
                      </CommandEmpty>
                      <CommandGroup>
                        <div className="max-h-80 overflow-auto">
                          {floors.map((f) => (
                            <CommandItem
                              key={f}
                              value={f}
                              onSelect={(val) => {
                                onChange(val);
                                setIsOpenFloor(false);
                              }}
                            >
                              {f}
                            </CommandItem>
                          ))}
                        </div>
                        <CommandItem
                          className="mt-1 border-t text-blue-primary"
                          onSelect={() => {
                            setDialogOpen(true);
                            setAddFiled("floor");
                          }}
                          value={""}
                        >
                          <Plus size={16} />
                          {t("settingSeatMap.seatMap.floor.addNew")}
                        </CommandItem>
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
                {fieldState.error && (
                  <p className="mt-2 text-xs text-error">
                    {fieldState.error?.message}
                  </p>
                )}
              </>
            );
          }}
        />
      </div>
      <div className={`${seatMapSelected ? "col-span-1" : "col-span-2"}`}>
        <Label htmlFor="floor" className="text-[13px] font-semibold whitespace-nowrap">
          {t("settingSeatMap.seatMap.gridLayout")}
        </Label>

        {seatMapSelected ? (
          <div className="flex items-center justify-center border border-[#E4E4E7] rounded-md bg-white">
            <div className="flex items-center justify-around flex-1 px-1">
              <div className="flex gap-1 items-center">
                <TfiControlPause />
                <span>{getValues("maxY")}</span>
              </div>
              <MdClose />
              <div className="flex gap-1 items-center">
                <TfiControlPause className="rotate-90" />
                <span>{getValues("maxX")}</span>
              </div>
            </div>
            <EditLayoutDialog
              isOpen={isOpenEditLayout}
              onOpenChange={setIsOpenEditLayout}
              handleLayoutEdit={handleLayoutEdit}
            />
          </div>
        ) : (
          <div className="flex gap-2 items-center">
            <Controller
              control={control}
              name="maxY"
              render={({
                field: { value, onChange, ...field },
                fieldState,
              }) => (
                <>
                  <PrefixInput
                    type="number"
                    value={value || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || (Number(val) <= 10 && Number(val) > 0))
                        onChange(Number(val));
                    }}
                    {...field}
                    prefixIcon={<TfiControlPause />}
                    max={10}
                    min={1}
                  />
                  {fieldState.error && (
                    <p className="mt-2 text-xs text-error">
                      {fieldState.error?.message}
                    </p>
                  )}
                </>
              )}
            />
            <X size={16} />
            <Controller
              control={control}
              name="maxX"
              render={({
                field: { value, onChange, ...field },
                fieldState,
              }) => (
                <>
                  <PrefixInput
                    type="number"
                    value={value || ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "" || (Number(val) <= 10 && Number(val) > 0))
                        onChange(Number(val));
                    }}
                    {...field}
                    prefixIcon={<TfiControlPause className="rotate-90" />}
                    max={10}
                    min={1}
                  />
                  {fieldState.error && (
                    <p className="mt-2 text-xs text-error">
                      {fieldState.error?.message}
                    </p>
                  )}
                </>
              )}
            />
          </div>
        )}
      </div>
      <AdditionalBranchFloorDialog
        isOpen={dialogOpen}
        setOpen={setDialogOpen}
        handleAdd={handleAddBranchFloor}
        addFiled={addFiled}
        branches={branches}
        floors={floors}
      />
      <ConfirmLayoutDialog
        isOpen={isOpenBranchConfirm}
        setOpen={setIsOpenBranchConfirm}
        erasedNodes={eraseNodes}
        onBack={() => {
          setIsOpenEditLayout(true);
          setIsOpenBranchConfirm(false);
        }}
        handleConfirm={() => {
          setIsOpenBranchConfirm(false);
          setNodes(keepNodes);
          if (inputEditLayout) {
            setValue("maxX", inputEditLayout.maxX);
            setValue("maxY", inputEditLayout.maxY);
          }
        }}
      />
    </div>
  );
};

export default SettingSeatMapInput;
