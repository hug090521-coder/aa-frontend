// import { HiOutlineMenuAlt2, HiOutlineMenu } from 'react-icons/hi'
import { LuPanelRightClose, LuPanelRightOpen } from "react-icons/lu";
import type { CommonProps } from '@/@types/common'

export interface NavToggleProps extends CommonProps {
    toggled?: boolean
}

const NavToggle = ({ toggled, className }: NavToggleProps) => {
    return (
        <div className={className}>
            {toggled ? <LuPanelRightOpen /> : <LuPanelRightClose />}
        </div>
    )
}

export default NavToggle
