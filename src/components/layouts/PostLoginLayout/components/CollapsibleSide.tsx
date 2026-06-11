import SideNav from '@/components/template/SideNav'
import Header from '@/components/template/Header'
import SideNavToggle from '@/components/template/SideNavToggle'
import UserProfileDropdown from '@/components//template/UserProfileDropdown'
import LayoutBase from '@/components//template/LayoutBase'
import { LAYOUT_COLLAPSIBLE_SIDE } from '@/constants/theme.constant'
import type { CommonProps } from '@/@types/common'
import LanguageSelector from '@/components/template/LanguageSelector'
import Notification from '@/components/template/Notification'
import { BreadCrumbs } from '@/components/shared/BreadCrumbs/BreadCrumbCustom'
import { PermissionCode } from '@/@types/users'
import { AlertPopupToggleShort } from '@/components/template/SettingDropdown/components/AlertPopupToggleShort'
import { usePermissions } from '@/hooks/usePermissions'


const CollapsibleSide = ({ children }: CommonProps) => {
    const { hasAnyPermission } = usePermissions();
    const hasViewPopupPermission = hasAnyPermission([PermissionCode.VIEW_ALERT_LIST, PermissionCode.READ_NOTIFICATION])

    return (
        <LayoutBase
            type={LAYOUT_COLLAPSIBLE_SIDE}
            className="app-layout-collapsible-side flex flex-auto flex-col"
        >
            <div className="flex flex-auto min-w-0">
                {/* {larger.lg && <SideNav />} */}
                <SideNav mode='dark' />
                <div className="flex flex-col flex-auto min-h-screen min-w-0 relative w-full">
                    <Header
                        className="shadow dark:shadow-2xl"
                        headerStart={
                            <>
                                {/* {smaller.lg && <MobileNav />} */}
                                {/* {larger.lg && <SideNavToggle />} */}
                                <SideNavToggle />
                                <BreadCrumbs />
                            </>
                        }
                        headerEnd={
                            <>
                                <AlertPopupToggleShort />
                                <LanguageSelector />
                                {
                                    hasViewPopupPermission && <Notification />
                                }
                                <UserProfileDropdown hoverable={false} />
                            </>
                        }
                    />
                    <div className="h-full flex flex-auto flex-col">
                        {children}
                    </div>
                </div>
            </div>
        </LayoutBase>
    )
}

export default CollapsibleSide
