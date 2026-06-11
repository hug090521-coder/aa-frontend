import withHeaderItem from '@/utils/hoc/withHeaderItem'
import type { CommonProps } from '@/@types/common'
import { Dropdown } from '@/components/ui'
import { PiGearDuotone } from 'react-icons/pi'
import classNames from '@/utils/classNames'
import { AlertPopupToggle } from './components/AlertPopupToggle'
import { PermissionCode } from '@/@types/users'
import useTranslation from '@/utils/hooks/useTranslation'
import { usePermissions } from '@/hooks/usePermissions'

const _SettingDropdown = ({ className }: CommonProps) => {
    const { t } = useTranslation();
    const { hasPermission } = usePermissions();

    const hasSettingPermission = hasPermission(PermissionCode.VIEW_ALERT_POPUP)

    if (!hasSettingPermission) {
        return <></>;
    }

    return (
        <Dropdown
            className="flex"
            toggleClassName="flex items-center"
            renderTitle={
                <div className={classNames('text-2xl', className)}>
                    <PiGearDuotone />
                </div>
            }
            placement="bottom-end"
            menuClass="w-[300px] p-5 "
        >
            <Dropdown.Item
                variant="header"
            >
                <div className='flex flex-col gap-0.5'>
                    <h3 className="text-sm font-bold">
                        {t('settingHeader.title')}
                    </h3>
                    <p className="text-xs">
                        {t('settingHeader.description')}
                    </p>
                </div>
            </Dropdown.Item>
            <Dropdown.Item
                variant="divider"
                className='mb-4'
            />
            <Dropdown.Item
                variant="header"
            >
                <AlertPopupToggle />
            </Dropdown.Item>
        </Dropdown>
    )
}

const SettingDropdown = withHeaderItem(_SettingDropdown)

export default SettingDropdown
