import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/shadcn/dialog";
import { Loader2 } from "lucide-react";
import { type FC } from "react";
import { errorHandler } from "@/helpers/errorHandler";
import { Notification, toast } from "@/components/ui";
import useTranslation from "@/utils/hooks/useTranslation";
import { useDeleteSeatMap } from "../../service/settingSeatMapService";
import { RequiredPermissionsWrapper } from "@/auth/RequiredPermissionsWrapper";
import { PermissionCode } from "@/@types/users";

type DeleteSeatMapModalProps = {
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
  seatMapSelected: SeatMap | null;
};

export const DeleteSeatMapModal: FC<DeleteSeatMapModalProps> = (props) => {
  const { t } = useTranslation();
  const { isOpen, onOpenChange, seatMapSelected } = props;

  const { mutate, isPending } = useDeleteSeatMap();

  const handleDelete = (id: string) => {
    try {
      mutate(id);
    } catch (error) {
      errorHandler(error);
    } finally {
      toast.push(
        <Notification 
        // title={t("common.deleteSuccess")} 
        type={"success"}>
          {t("settingSeatMap.notification.deleteSuccess")}
        </Notification>
      );
      onOpenChange(false);
    }
  };

  if (!seatMapSelected) {
    return <></>;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {t("settingSeatMap.seatMap.dialog.deleteSeatMap.title")}
          </DialogTitle>
          <DialogDescription
            dangerouslySetInnerHTML={{
              __html: t(
                "settingSeatMap.seatMap.dialog.deleteSeatMap.description",
                {
                  name: seatMapSelected.name,
                }
              ),
            }}
          />
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant={"outline"}>
              {t("settingSeatMap.seatMap.dialog.deleteSeatMap.btnCancel")}
            </Button>
          </DialogClose>
          <Button
            variant={"destructive"}
            disabled={isPending}
            onClick={() => handleDelete(seatMapSelected.id)}
          >
            {isPending && <Loader2 className="animate-spin" />}
            {t("settingSeatMap.seatMap.dialog.deleteSeatMap.btnDelete")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
