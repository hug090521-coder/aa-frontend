import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/shadcn/alert-dialog";
import { Loader2 } from "lucide-react";
import { Button } from "../shadcn/button";
import useTranslation from "@/utils/hooks/useTranslation";
interface Props {
  title: string;
  description: string;
  confirmButton: {
    text: string;
    variant: "default" | "outline" | "destructive";
  };
  open?: boolean;
  isLoadingAction?: boolean;
  handleOpenChange?: (open: boolean) => void;
  handleConfirm: () => void;
  children?: React.ReactNode;
}

function ConfirmDialog({
  title,
  description,
  confirmButton,
  open,
  isLoadingAction = false,
  handleOpenChange,
  handleConfirm,
  children,
}: Props) {
  const alertDialogProps = {
    ...(open !== undefined && { open }),
    ...(handleOpenChange && { onOpenChange: handleOpenChange }),
  };
  const { t } = useTranslation()
  return (
    <AlertDialog {...alertDialogProps}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent className="z-50">
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="whitespace-pre-line">{description}</AlertDialogDescription>
        <AlertDialogFooter>
          <AlertDialogCancel className="h-8 text-xs">{t('common.cancel')}</AlertDialogCancel>
          <Button
            className="min-w-16 h-8"
            disabled={isLoadingAction}
            variant={confirmButton.variant}
            onClick={handleConfirm}
          >
            {isLoadingAction ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <span className="text-xs">{confirmButton.text}</span>
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default ConfirmDialog;
