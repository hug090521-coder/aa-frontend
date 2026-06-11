import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import type { Dispatch, FC, SetStateAction } from "react";
import type { Role } from "../types/userRole";
import { useTranslation } from "react-i18next";
import { errorHandler } from "@/helpers/errorHandler";
import { useDeleteUserRoleModal } from "../lib/useDeleteUserRoleModal";

type DeleteUserRoleModalProps = {
  isOpend: boolean;
  setClose: Dispatch<SetStateAction<boolean>>;
  roleData: Role | null;
};

export const DeleteUserRoleModal: FC<DeleteUserRoleModalProps> = (props) => {
  const { t } = useTranslation();
  const {
    isOpend,
    setClose,
    roleData,
  } = props;

  const {
    mutateAsyncDelete,
    isPendingDelete,
  } = useDeleteUserRoleModal();

  const handleDeleteUserRole = async (userId: string) => {
    try {
      await mutateAsyncDelete(userId);
    } catch (error) {
      errorHandler(error);
    } finally {
      setClose(false);
    }
  };

  if (!roleData) {
    return <></>;
  }

  return (
    <Dialog open={isOpend} onOpenChange={setClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("user.roleManagement.deleteRoleTitle")}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-black font-body ">
          {t("user.roleManagement.deleteRoleWarning")}: {"\n"}
          <span className="font-bold w-full">{roleData.name}</span>
        </p>
        <DialogFooter>
          <Button
            variant={"outline"}
            type="reset"
            onClick={() => setClose(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            variant={"destructive"}
            disabled={isPendingDelete}
            onClick={() => handleDeleteUserRole(roleData.id)}
          >
            {isPendingDelete && <Loader2 className="animate-spin" />}
            {t("common.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
