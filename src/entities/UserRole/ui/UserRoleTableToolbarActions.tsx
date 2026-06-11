import { CreateUserRoleModal } from "./CreateUserRoleModal";
import { Button } from "@/components/shadcn/button";
import { IoMdAdd } from "react-icons/io";
import { useTranslation } from "react-i18next";


export function UserRoleTableToolbarActions() {
    const { t } = useTranslation();

    return (
        <>
            <CreateUserRoleModal>
                <Button
                    variant={'primary'}
                    size={'sm'}
                >
                    <IoMdAdd />
                    {t('user.roleManagement.addRole')}
                </Button>
            </CreateUserRoleModal>
        </>
    )
}