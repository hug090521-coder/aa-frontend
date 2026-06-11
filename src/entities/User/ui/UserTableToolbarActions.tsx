import { Button } from "@/components/shadcn/button";
import { IoMdAdd } from "react-icons/io";
import { RefreshCw, Loader2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/shadcn/tooltip";
import { useTranslation } from "react-i18next";
import { CreateUserModal } from "./CreateUserModal";
import { useValidateUsersBulk } from "../service/validateUserService";
import toast from '@/components/ui/toast';
import { Notification } from "@/components/ui";

interface UserTableToolbarActionsProps {
    users?: Array<{ email: string; id: string }>;
    onValidationComplete?: () => void;
}

export function UserTableToolbarActions({ 
    users = [], 
    onValidationComplete 
}: UserTableToolbarActionsProps) {
    const { t } = useTranslation();
    const validateUsersMutation = useValidateUsersBulk();

    const handleRefreshUserStatus = async () => {
        if (!users || users.length === 0) {
            toast.push(
                <Notification
                    // title={t("common.error")}
                    type="danger"
                >
                    {t("user.validationResult.noUsers")}
                </Notification>
            );
            return;
        }

        const emails = users.map(user => user.email).filter(Boolean);
        
        if (emails.length === 0) {
            toast.push(
                <Notification
                    // title={t("common.error")}
                    type="danger"
                >
                    {t("user.validationResult.noValidEmails")}
                </Notification>
            );
            return;
        }

        try {
            const result = await validateUsersMutation.mutateAsync(emails);
            
            if (!result.success) {
                toast.push(
                    <Notification
                        // title={t("common.error")}
                        type="danger"
                    >
                        {result.message || t("user.validationResult.error")}
                    </Notification>
                );
                return;
            }
            
            // Hiển thị thông báo đơn giản
            toast.push(
                <Notification
                    // title={t("common.success")}
                    type="success"
                >
                    {t("user.validationResult.checkComplete")}
                </Notification>
            );
            
            // Refresh lại bảng users
            onValidationComplete?.();
            
        } catch (error) {
            console.error("Error validating users:", error);
            toast.push(
                <Notification
                    // title={t("common.error")}
                    type="danger"
                >
                    {t("user.validationResult.error")}
                </Notification>
            );
        }
    };

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                onClick={handleRefreshUserStatus}
                disabled={validateUsersMutation.isPending}
                // className="mr-2"
            >
                {validateUsersMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <RefreshCw className="mr-2 h-4 w-4" />
                )}
                {validateUsersMutation.isPending ? t("user.checking") : t("user.refreshStatus")}
            </Button>
            {/* <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{t("user.validationResult.tooltipText", { count: users.length })}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider> */}
            {/* <CreateUserModal>
                <Button
                    variant={'primary'}
                    size={'sm'}
                >
                    <IoMdAdd />
                    {t('user.addUser')}
                </Button>
            </CreateUserModal> */}
        </>
    )
}