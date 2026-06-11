import withHeaderItem from '@/utils/hoc/withHeaderItem'
import { useThemeStore } from '@/store/themeStore'
import useResponsive from '@/utils/hooks/useResponsive'
import NavToggle from '@/components/shared/NavToggle'
import type { CommonProps } from '@/@types/common'
import { useEffect } from 'react'

const _SideNavToggle = ({ className }: CommonProps) => {
    const { layout, setSideNavCollapse } = useThemeStore((state) => state)

    const sideNavCollapse = layout.sideNavCollapse

    const { larger } = useResponsive()

    const onCollapse = () => {
        setSideNavCollapse(!sideNavCollapse)
    }

    useEffect(() => {
        if (larger.lg === sideNavCollapse) {
            setSideNavCollapse(!larger.lg);
        }
    }, [larger.lg])

    return (
        <>
            {/* {larger.md && ( */}
            <div className={className} role="button" onClick={onCollapse}>
                <NavToggle className="text-lg text-gray-600" toggled={sideNavCollapse} />
            </div>
            {/* )} */}
        </>
    )
}

const SideNavToggle = withHeaderItem(_SideNavToggle)

export default SideNavToggle
