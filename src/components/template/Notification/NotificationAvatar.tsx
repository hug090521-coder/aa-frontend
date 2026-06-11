import Avatar from '@/components/ui/Avatar'
import acronym from '@/utils/acronym'
import useRandomBgColor from '@/utils/hooks/useRandomBgColor'
import {
    HiOutlineCalendar,
    HiOutlineClipboardCheck,
    HiOutlineInformationCircle,
} from 'react-icons/hi'
import { TiWarningOutline } from "react-icons/ti";

const imagePath = '/img/avatars/'

const GeneratedAvatar = ({ target }: { target: string }) => {
    const color = useRandomBgColor()
    return (
        <Avatar shape="circle" className={`text-gray-900 ${color(target)}`}>
            {acronym(target)}
        </Avatar>
    )
}

const NotificationAvatar = (props: {
    type: number
    target: string
    image: string
    status: string
}) => {
    const { type, target, image, status } = props
    switch (type) {
        case 0:
            if (image) {
                return <Avatar shape="circle" src={`${imagePath}${image}`} />
            } else {
                return <GeneratedAvatar target={target} />
            }
        case 1:
            return (
                <Avatar
                    shape="circle"
                    className="bg-sky-200 text-gray-900"
                    icon={<HiOutlineCalendar />}
                />
            )
        case 2:
            return (
                <Avatar
                    shape="circle"
                    className={
                        status === 'succeed'
                            ? 'bg-emerald-200 text-gray-900'
                            : 'bg-orange-200 text-gray-900'
                    }
                    icon={
                        status === 'succeed' ? (
                            <HiOutlineClipboardCheck />
                        ) : (
                            <TiWarningOutline />
                        )
                    }
                />
            )
        case 3:
            return (
                <Avatar
                    shape="circle"
                    className="bg-sky-200 text-gray-900"
                    icon={<HiOutlineInformationCircle />}
                />
            )
        default:
            return <Avatar />
    }
}

export default NotificationAvatar
