import { DataTableWithCollapsible } from "@/components/template/DataTable/DataTableWithCollapsible";
import { useState } from "react";
import { useAIGuidanceTable } from "../../lib/useAIGuidanceTable";
import useTranslation from "@/utils/hooks/useTranslation";
import TagsCollapsibleContent from "./TagsCollapsibleContent";
import SettingAIGuidance from "./SettingAIGuidance";
import AIGuidanceToolbarActions from "./AIGuidanceToolbarActions";
import { DeleteAiGuidanceModal } from "./DeleteAiGuidanceModal";
import { ActiveAiGuidanceModal } from "./ActiveAiGuidanceModal";
import { DuplicateAiGuidanceModal } from "./DuplicateAiGuidanceModal";

const AIGuidanceTable = () => {
  const { t } = useTranslation();
  const [isCreateAIGuidance, setIsCreateAIGuidance] = useState(false);

  const { table, rowAction, setRowAction, totalItem, isLoading, filterFields } =
    useAIGuidanceTable();
  return (
    <>
      {!isCreateAIGuidance && rowAction?.type !== "edit" && (
        <DataTableWithCollapsible
          loading={isLoading}
          table={table}
          renderCollapsibleContent={({ row }) => (
            <TagsCollapsibleContent
              row={row}
              totalColumns={table.getAllFlatColumns().length}
            />
          )}
        >
          <div className="w-full flex items-end justify-between">
            <p className="font-semibold text-black">
              {t("aiGuidance.total")} ({totalItem})
            </p>
            <AIGuidanceToolbarActions
              table={table}
              onCreate={() => setIsCreateAIGuidance(true)}
              filterFields={filterFields}
            />
          </div>
        </DataTableWithCollapsible>
      )}
      {(isCreateAIGuidance || rowAction?.type === "edit") && (
        <SettingAIGuidance
          onBack={() => {
            setRowAction(null);
            setIsCreateAIGuidance(false);
          }}
          setRowAction={setRowAction}
          setIsCreateAIGuidance={setIsCreateAIGuidance}
          aiGuidanceSelected={rowAction?.row?.original}
        />
      )}

      <ActiveAiGuidanceModal
        isOpened={rowAction?.type === "active"}
        onOpen={() => setRowAction(null)}
        aiGuidanceSelected={rowAction?.row?.original ?? null}
      />
      <DeleteAiGuidanceModal
        isOpen={rowAction?.type === "delete"}
        onOpenChange={() => setRowAction(null)}
        aiGuidanceSelected={rowAction?.row?.original ?? null}
      />
      <DuplicateAiGuidanceModal
        isOpened={rowAction?.type === "duplicate"}
        onOpen={() => setRowAction(null)}
        aiGuidanceSelected={rowAction?.row?.original ?? null}
      />
    </>
  );
};

export default AIGuidanceTable;
