import { DataTableWithDragDrop } from "@/components/template/DataTable/DataTableWithDragDrop";
import { useAIChecklistTable } from "../lib/useAIChecklistTable";
import useTranslation from "@/utils/hooks/useTranslation";
import { AIChecklistTableToolbarActions } from "./AIChecklistTableToolbarActions";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";
import { Button } from "@/components/shadcn/button";
import { IoMdAdd } from "react-icons/io";
import { useEffect, useState } from "react";
import { CreateAIChecklistModal } from "./CreateAIChecklistModal";
import { EditAIChecklistModal } from "./EditAIChecklistModal";
import { DeleteAIChecklistModal } from "./DeleteAIChecklistModal";
import { ActiveAIChecklistModal } from "./ActiveAIChecklistModal";
import { Notification, toast } from "@/components/ui";
import IconInfoRedSvg from "@/assets/svg/IconInfoRedSvg";
import { useCurrentUser } from "@/entities/User/service/userService";
import { checkUserPermissions } from "@/utils/util";
import { AIChecklistTableToolbarFilter } from "./AIChecklistTableToolbarFilter";

export const AIChecklistTable = () => {
    const { t } = useTranslation();
    const [isOpenCreateModal, setIsOpenTopicModal] = useState<boolean>(false)
    const { data } = useCurrentUser();

    const {
        table,
        filterFields,
        rowAction,
        setRowAction,
        totalItem,
        isLoading,
        isTotalExceed,
        handleReorderAIChecklist,
    } = useAIChecklistTable();

    useEffect(() => {
        if (isTotalExceed) {
            toast.push(
                <Notification
                    duration={4000}
                    customIcon={<IconInfoRedSvg width={20} height={20} />}
                    className="rounded-lg bg-gray-700"
                    width={400}
                >
                    <p className="text-sm font-normal text-white">
                        {t('aiChecklist.activeModal.messageEnableMax')}
                    </p>
                </Notification>,
                // { offsetY: 160 }
            )
        }
    }, [isTotalExceed])

    return (
        <>
            <DataTableWithDragDrop
                table={table}
                loading={isLoading}
                pageSizeOptions={[10, 20, 30, 40, 50, 100]}
                onDragEnd={handleReorderAIChecklist}
                disabledDrag={checkUserPermissions(data?.permissions ?? [], PermissionCode.AI_CHECKLIST_CONFIG)}
            >
                <div className="w-full flex items-center justify-between">
                    {/* <p className="font-semibold text-black">
                        {t("aiChecklist.table.total")} ({totalItem})
                    </p> */}
                    <div className={"flex flex-col w-full items-center justify-center gap-1 overflow-auto p-[1px]"}   >
                        <AIChecklistTableToolbarActions
                            table={table}
                            filterFields={filterFields}
                        >
                            <RequiredPermissionsWrapper
                                permissions={PermissionCode.AI_CHECKLIST_CONFIG}
                            >
                                <CreateAIChecklistModal
                                    isOpened={isOpenCreateModal}
                                    onClose={val => setIsOpenTopicModal(val)}
                                >
                                    <Button
                                        variant={'primary'}
                                        size={'sm'}
                                    >
                                        <IoMdAdd />
                                        {t("aiChecklist.addNew")}
                                    </Button>
                                </CreateAIChecklistModal>
                            </RequiredPermissionsWrapper>
                        </AIChecklistTableToolbarActions>
                        <AIChecklistTableToolbarFilter
                            table={table}
                            filterFields={filterFields}
                        />
                    </div>
                </div>
            </DataTableWithDragDrop>

            <EditAIChecklistModal
                open={rowAction?.type === "edit"}
                onOpenChange={() => setRowAction(null)}
                aiChecklistSelected={rowAction?.row?.original ?? null}
            />
            <DeleteAIChecklistModal
                open={rowAction?.type === "delete"}
                onOpenChange={() => setRowAction(null)}
                aiChecklistSelected={rowAction?.row?.original ?? null}
            />
            <ActiveAIChecklistModal
                open={rowAction?.type === "active"}
                onOpenChange={() => setRowAction(null)}
                aiChecklistSelected={rowAction?.row?.original ?? null}
            />
        </>
    );
}