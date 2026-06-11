import { useState, type FC } from "react"
import useTranslation from "@/utils/hooks/useTranslation"

import { ConfigKeywordsTable } from "./ui/ConfigKeywordsTable";
import { Button } from "@/components/shadcn/button";
import CreateKeywordModal from "./ui/modal/CreateKeywordModal";

type Props = {
    configId: string
    metadata: any
}

export const ConfigKeywords: FC<Props> = () => {
    const { t } = useTranslation();

    const [openCreateModal, setopenCreateModal] = useState<boolean>(false);

    return (
        <div className="flex flex-col">
            <div className="flex items-center justify-between gap-10">
                <div className="">
                    <h3 className="text-lg font-bold">
                        {t("keywordsTab.title")}
                    </h3>
                    <p className="text-sm">
                        {t("keywordsTab.description")}
                    </p>
                </div>
                <Button className="bg-blue-primary" onClick={() => setopenCreateModal(true)}>{t("keywordsTab.btnAdd")}</Button>    
            </div>
            <div className="w-full bg-gray-300 h-[0.5px] my-4" />

            <div className="w-full max-h-[calc(100vh-300px)] overflow-auto pr-2">
                <ConfigKeywordsTable />
            </div>

            <CreateKeywordModal isOpen={openCreateModal} onOpenChange={setopenCreateModal} />
        </div>
    )
}