import { Button } from "@/components/shadcn/button";
import useTranslation from "@/utils/hooks/useTranslation";

type Props = {
    disabled: boolean;
    onClick?: () => void;
}

export const IconEnter = ({
    disabled,
    onClick,
}: Props) => {
    const { t } = useTranslation();

    return (
        <Button
            type="button"
            size={'xs'}
            variant={'primary'}
            disabled={disabled}
            onClick={onClick}
        >
            {t("aiChecklist.createModal.enter")}
        </Button>
    )
}