import { Switch } from "@/components/shadcn/switch-custom";
import { FaCheck } from "react-icons/fa6";
import { RxCross2 } from "react-icons/rx";

type Props = {
    type: "active" | "default";
    active: boolean;
    onChange: () => void;
    disabled?: boolean;
}

export const ToggleActiveSummaryTemplate = ({ type, active, onChange, disabled = false }: Props) => {
    return (
        <Switch
            className="data-[state=checked]:bg-[#F2F5F9] data-[state=unchecked]:bg-[#F2F5F9]"
            checked={active}
            menuIcon={<IconMenuThumb />}
            checkedIcon={<FaCheck size={12} color="green" className="ml-1 mt-1" />}
            uncheckedIcon={<RxCross2 size={14} color="gray" />}
            onCheckedChange={onChange}
            disabled={disabled}
        />
    );
};

const IconMenuThumb = () => {
    return (
        <span className="bg-white rounded-sm p-1 flex">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M6 10V2M3 10L3 2M9 10V2" stroke="#677489" strokeOpacity="0.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        </span>
    )
}