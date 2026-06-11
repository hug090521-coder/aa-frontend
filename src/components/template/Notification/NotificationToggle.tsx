import classNames from '@/utils/classNames'
import Badge from '@/components/ui/Badge'
import { PiBellDuotone } from 'react-icons/pi'

const NotificationToggle = ({
    className,
    count,
}: {
    className?: string
    count: number
}) => {
    return (
        <div className={classNames('text-2xl', className)}>
            {count ? (
                <Badge
                    badgeStyle={{ top: '1px', right: '4px', fontSize: 11 }}
                    innerClass='bg-red-500 p-[3px] rounded-full flex items-center justify-center'
                    content={count}
                    maxCount={10}
                >

                    <PiBellDuotone />
                </Badge>
            ) : (
                <PiBellDuotone />
            )}
        </div>
    )
}

export default NotificationToggle
