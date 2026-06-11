import { Helmet } from 'react-helmet-async';
import { UserGroupTable } from '@/entities/UserGroup/ui/UserGroupTable';
import useTranslation from '@/utils/hooks/useTranslation';

export const UserGroupView = () => {
    const { t } = useTranslation();
    return (
        <>
            <Helmet>
                <title>{`${t('nav.userManagement.groupList')} – Agent Assist`}</title>
            </Helmet>
            <div className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full'>
                <UserGroupTable />
            </div>
        </>
    )
}

