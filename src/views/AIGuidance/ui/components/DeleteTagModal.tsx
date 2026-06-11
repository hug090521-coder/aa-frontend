import { Button } from "@/components/shadcn/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/shadcn/dialog";
import { type ReactNode } from "react";
import useTranslation from "@/utils/hooks/useTranslation";

interface Props {
  children: ReactNode;
  onClick: () => void;
  name: string;
  isOpen: boolean;
  onOpenChange: (value: boolean) => void;
}

export function DeleteTagModal({ children, onClick, name, isOpen, onOpenChange }: Props) {
  const { t } = useTranslation();
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <form>
        <DialogTrigger asChild>{children}</DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {t("aiGuidance.settingAiGuidance.deleteTag.title")}
            </DialogTitle>
            <DialogDescription
              dangerouslySetInnerHTML={{
                __html: t(
                  "aiGuidance.settingAiGuidance.deleteTag.description",
                  {
                    name,
                  }
                ),
              }}
            />
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("common.cancel")}</Button>
            </DialogClose>
            <Button variant={"destructive"} type="submit" onClick={onClick}>
              {t("common.delete")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </form>
    </Dialog>
  );
}
