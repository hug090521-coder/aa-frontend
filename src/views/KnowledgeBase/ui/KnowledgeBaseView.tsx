import { Helmet } from 'react-helmet-async';
import { TopicTable } from '@/entities/KnowledgeBase/Topic/ui/TopicTable';
import useTranslation from '@/utils/hooks/useTranslation';
import { useState } from 'react';


export const KnowledgeBaseView = () => {
    const { t } = useTranslation();

    const [isOpenCreateTopicModal, setIsOpenCreateTopicModal] = useState<boolean>(false)
    return (
        <>
            <Helmet>
                <title>{`${t("knowledgeBase.title")} – Agent Assist`}</title>
            </Helmet>
            <div className='p-4 bg-white rounded-lg border border-gray-200 flex flex-col'>
                {/* <div className='w-full flex justify-between items-center mb-1'>
                    <h1 className="text-xl font-medium mb-4">
                        {t("knowledgeBase.title")}
                    </h1>
                    <CreateTopicModal
                        isOpened={isOpenCreateTopicModal}
                        onClose={(val) => setIsOpenCreateTopicModal(val)}
                    >
                        <Button
                            variant={'primary'}
                            size={'sm'}
                        >
                            <IoMdAdd />
                            {t("knowledgeBase.topicTable.addNew")}
                        </Button>
                    </CreateTopicModal>
                </div> */}
                <TopicTable />
            </div>
        </>
    )
}

