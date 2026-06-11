import SpaceSignBoard from "@/assets/svg/SpaceSignBoard";
import Loading from "@/components/shared/Loading";
import { CallHistoryDetailProvider } from "@/entities/CallHistoryDetail/lib/CallHistoryDetailProvider";
import { fetchCallDetailAccessible } from "@/entities/CallHistoryDetail/service/callHistoryDetailApi";
import { CallHistoryDetail } from "@/entities/CallHistoryDetail/ui/CallHistoryDetail";
import useTranslation from "@/utils/hooks/useTranslation";
import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useParams } from "react-router-dom";

export const CallHistoryDetailView = () => {
  const { t } = useTranslation();
  const { callId } = useParams();
  const [loading, setLoading] = useState(true);
  const [accessible, setAccessible] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAccess = async () => {
      if (!callId) return;

      try {
        setLoading(true);
        const res = await fetchCallDetailAccessible(callId);
        setAccessible(true);
      } catch (err: any) {
        if (err.response?.status === 403 || err.response?.status === 304) {
          setAccessible(false);
        } else {
          console.error("Unexpected error:", err);
          setAccessible(false);
        }
      } finally {
        setLoading(false);
      }
    };

    if (callId) checkAccess();
  }, [callId]);

  return (
    <>
      <Helmet>
        <title>{`${t("callHistoryDetail.title")} – Agent Assist`}</title>
      </Helmet>
      {loading && (
        <div className="flex-1 flex items-center justify-center">
          <Loading loading={true} />
        </div>
      )}
      {!loading && accessible && (
        <CallHistoryDetailProvider>
          <div className="p-4 bg-white rounded-lg border border-gray-200 flex flex-col h-full">
            <CallHistoryDetail />
          </div>
        </CallHistoryDetailProvider>
      )}
      {!loading && !accessible && (
        <div className="h-full flex flex-col items-center justify-center">
                <SpaceSignBoard height={280} width={280} />
                <div className="mt-10 text-center">
                    <h3 className="mb-2">{ t("common.accessDenied") }</h3>
                    <p className="text-base">
                        {t("common.contactAdmin")}
                    </p>
                </div>
            </div>
      )}
    </>
  );
};
