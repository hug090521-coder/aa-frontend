import type { User } from "@/@types/users";
import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { useEffect, type Dispatch, type FC, type SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { useDeleteUserService } from "../service/deleteUserService";
import { Notification, toast } from "@/components/ui";
import { errorHandler } from "@/helpers/errorHandler";

type DeleteUserModalProps = {
  isOpend: boolean;
  setClose: Dispatch<SetStateAction<boolean>>;
  userData: User | null;
};

export const DeleteUserModal: FC<DeleteUserModalProps> = (props) => {
  const { t } = useTranslation();
  const {
    isOpend,
    setClose,
    userData
  } = props;

  const {
    mutateAsync: mutateAsyncDelete,
    isPending: isPendingDelete,
    isSuccess: isSuccessDelete,
  } = useDeleteUserService();

  const handleDeleteUser = async (userId: string) => {
    try {
      await mutateAsyncDelete(userId);
    } catch (error) {
      errorHandler(error);
    } finally {
      setClose(false);
    }
  };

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

  if (!userData) {
    return <></>;
  }

  return (
    <Dialog open={isOpend} onOpenChange={setClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("user.modal.deleteTitle")}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-black font-body ">
          {t("user.modal.deleteUserWarning")}: {"\n"}
          <span className="font-bold w-full">{userData.email}</span>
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
            onClick={() => handleDeleteUser(userData.id)}
          >
            {isPendingDelete && <Loader2 className="animate-spin" />}
            {t("common.delete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
