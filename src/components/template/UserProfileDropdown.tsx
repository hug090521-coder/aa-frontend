import { Avatar, AvatarFallback, AvatarImage } from '@/components/shadcn/avatar'
import Dropdown from '@/components/ui/Dropdown'
import withHeaderItem from '@/utils/hoc/withHeaderItem'
import { useSessionUser } from '@/store/authStore'
import { Link } from 'react-router-dom'
import { PiSignOutDuotone } from 'react-icons/pi'
import { useAuth } from '@/auth'
import { getAvatarFallback, AVATAR_FALLBACK_CLASSES } from '@/utils/avatar'
import useTranslation from '@/utils/hooks/useTranslation'

type DropdownList = {
    label: string
    path: string
    icon: JSX.Element
}

const dropdownItemList: DropdownList[] = [
]

const _UserDropdown = () => {
    const { avatar, email, firstName, lastName } = useSessionUser((state) => state.user)
    const { t } = useTranslation()
    const { signOut } = useAuth()

    const handleSignOut = () => {
        signOut()
    }

    const fullName = `${firstName || ''} ${lastName || ''}`.trim() || 'Anonymous'

    return (
        <Dropdown
            className="flex"
            toggleClassName="flex items-center"
            renderTitle={
                <div className="cursor-pointer flex items-center">
                    <Avatar className="w-8 h-8">
                        <AvatarImage src={avatar || ''} alt="avatar" />
                        <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                            {getAvatarFallback(fullName)}
                        </AvatarFallback>
                    </Avatar>
                </div>
            }
            placement="bottom-end"
        >
            <Dropdown.Item variant="header">
                <div className="py-2 px-3 flex items-center gap-3">
                    <Avatar className="w-10 h-10">
                        <AvatarImage src={avatar || ''} alt="avatar" />
                        <AvatarFallback className={AVATAR_FALLBACK_CLASSES}>
                            {getAvatarFallback(fullName)}
                        </AvatarFallback>
                    </Avatar>
                    <div>
                        <div className="font-bold text-gray-900 dark:text-gray-100">
                            {fullName}
                        </div>
                        <div className="text-xs">
                            {email || 'No email available'}
                        </div>
                    </div>
                </div>
            </Dropdown.Item>
            <Dropdown.Item variant="divider" />
            {dropdownItemList.map((item) => (
                <Dropdown.Item
                    key={item.label}
                    eventKey={item.label}
                    className="px-0"
                >
                    <Link className="flex h-full w-full px-2" to={item.path}>
                        <span className="flex gap-2 items-center w-full">
                            <span className="text-xl">{item.icon}</span>
                            <span>{item.label}</span>
                        </span>
                    </Link>
                </Dropdown.Item>
            ))}
            <Dropdown.Item
                eventKey="Sign Out"
                className="gap-2"
                onClick={handleSignOut}
            >
                <span className="text-xl">
                    <PiSignOutDuotone />
                </span>
                <span>{t('auth.signOut')}</span>
            </Dropdown.Item>
        </Dropdown>
    )
}

const UserDropdown = withHeaderItem(_UserDropdown)

export default UserDropdown
