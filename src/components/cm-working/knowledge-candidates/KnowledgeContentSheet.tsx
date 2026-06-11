import React, { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/shadcn/sheet";
import { LuTextSelect } from "react-icons/lu";

import type { Knowledge } from "@/entities/KnowledgeBase/Knowledge/types";
import { usePublicDocumentLinkService } from "@/entities/KnowledgeBase/Topic/service/topicService";
import Loading from "@/components/shared/Loading";

type Props = {
  children?: React.ReactNode;
  knowledgeBases?: Knowledge[];
  open: boolean;
  onOpen: (value: boolean) => void;
};
function KnowledgeContentSheet({
  knowledgeBases,
  children,
  open,
  onOpen,
}: Props) {
  const { t } = useTranslation();

  const sheetProps = {
    ...(open !== undefined && { open }),
    ...(onOpen && { onOpenChange: onOpen }),
  };

  const [knowledgeBase] = knowledgeBases || [];

  const [publicDocument, setPublicDocument] = useState<string>();

  const {
    mutateAsync: handlePublicDocumentLink,
    isPending: isLoadingPublicDocumentLink,
    error: errorPublicDocumentLink,
    isError: isErrorPublicDocumentLink,
  } = usePublicDocumentLinkService();

  const messageErrorPublicDocumentLink = useMemo(() => {
    if (errorPublicDocumentLink) {
      const errorCode = errorPublicDocumentLink?.response?.errors?.[0]?.code || '';
      if (errorCode) {
        return t(`cmWorking.knowledgeCandidatesModal.errorMessage.${errorCode}`, { docId: knowledgeBase.topicId });
      }
      return "-";
    }
    return "";
  }, [errorPublicDocumentLink, t, knowledgeBase?.topicId]);

  useEffect(() => {
    if (knowledgeBase && knowledgeBase.topicId && open) {
      const fetchPublicDocument = async () => {
        try {
          const link = await handlePublicDocumentLink(knowledgeBase.topicId);
          setPublicDocument(link);
        } catch (error) {
          console.error("Error fetching public document link:", error);
        }
      }
      fetchPublicDocument();
    }
  }, [open, knowledgeBase])




  return (
    <Sheet key="right" {...sheetProps}>
      <SheetTrigger
        className="cursor-pointer items-center gap-2 mb-2 hover:text-primary"
        asChild
      >
        {children}
      </SheetTrigger>
      <SheetContent className="w-[40%] sm:max-w-none sm:min-w-[500px]">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <LuTextSelect />
            <p>{t("cmWorking.knowledgeCandidatesModal.title")}</p>
          </SheetTitle>
          <SheetDescription>
            <div className="h-[calc(100vh-90px)] space-y-2 pr-4 overflow-y-auto custom-scrollbar">
              {knowledgeBase ? (
                <>
                  <div className="flex items-center gap-2 ">
                    {!isLoadingPublicDocumentLink
                      ? (
                        isErrorPublicDocumentLink
                          ? (<span className="text-red-alert">{messageErrorPublicDocumentLink}</span>)
                          : (
                            <>
                              <span className="text-dark-text-primary font-semibold">
                                {t("cmWorking.knowledgeCandidatesModal.linkPublicTitle")}:
                              </span>
                              <a
                                href={publicDocument}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary hover:underline my-2"
                              >
                                {t("cmWorking.knowledgeCandidatesModal.linkPublicHere")}
                              </a>
                            </>
                          )
                      )
                      : <Loading
                        loading={true}
                        className="w-4 h-4 text-primary"
                      />
                    }
                  </div>
                  <div
                    key={knowledgeBase.id}
                    className="
                          prose 
                          prose-sm 
                          max-w-none 
                          text-[13px]
                          [&_*]:text-[13px] 
                          [&_*]:leading-relaxed 
                          [&_h1]:text-[13px] 
                          [&_h2]:text-[13px] 
                          [&_h3]:text-[13px] 
                          [&_p]:text-[13px] 
                          [&_li]:text-[13px] 
                          [&_a]:text-[13px] 
                          [&_a]:text-blue-primary
                          [&_strong]:text-[13px] 
                          [&_em]:text-[13px]
                        "
                    dangerouslySetInnerHTML={{
                      // __html: parseContent(knowledgeBase?.content),
                      __html: knowledgeBase?.content,
                    }}
                    style={{ whiteSpace: "pre-line" }}
                  />
                </>
              ) : (
                <div className="flex justify-center">
                  <p className="text-lg font-semibold text-dark-text-primary">
                    {t("common.noData")}
                  </p>
                </div>
              )}
            </div>
          </SheetDescription>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
}


const parseContent = (content: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return content.replace(
    urlRegex,
    (url) =>
      `
            <div className="" style={{ whiteSpace: "pre-line" }}>
                <a href="${url}" target="_blank" rel="noopener noreferrer" style="color: #1465FF; text-decoration: underline;">${url}</a>
            </div>
        `
  );
};


export default KnowledgeContentSheet;
