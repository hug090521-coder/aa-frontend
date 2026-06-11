import { useEffect } from "react";
import { useDeleteUserRoleService } from "../service/deleteUserRoleService";
import { Notification, toast } from "@/components/ui";
import { useTranslation } from "react-i18next";


export const useDeleteUserRoleModal = () => {
    const { t } = useTranslation();

    const {
        mutateAsync: mutateAsyncDelete,
        isPending: isPendingDelete,
        isSuccess: isSuccessDelete,
    } = useDeleteUserRoleService();

    useEffect(() => {
        if (isSuccessDelete) {
            toast.push(
                <Notification
                    // title={t("success")}
                    type={'success'}
                >
                    {t("common.deleteSuccess")}
                </Notification>
            )
        }
    }, [isSuccessDelete]);

    return {
        mutateAsyncDelete,
        isPendingDelete,
    }
}