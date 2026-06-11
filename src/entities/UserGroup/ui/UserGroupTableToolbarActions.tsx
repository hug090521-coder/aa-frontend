import { Button } from "@/components/shadcn/button";
import { IoMdAdd } from "react-icons/io";
import { useTranslation } from "react-i18next";
import { CreateUserGroupModal } from "./CreateUserGroupModal";
import { PermissionCode } from "@/@types/users";
import { usePermissions } from "@/hooks/usePermissions";

export function UserGroupTableToolbarActions() {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();
    const hasCreateUserGroupPermission = hasPermission(PermissionCode.ADD_TEAM)

    return (
        <>
            {
                hasCreateUserGroupPermission &&
                <CreateUserGroupModal>
                    <Button
                        variant={'primary'}
                        size={'sm'}
                    >
                        <IoMdAdd />
                        {t('userGroup.btnAdd')}
                    </Button>
                </CreateUserGroupModal>
            }
        </>
    )
}