import { CallSummaryNewProvider } from "@/components/cm-working/transcriptions/lib/CallSummaryNewProvider";
import { SilentMonitoringProvider } from "@/entities/SilentMonitoring/lib/SilentMonitoringProvider";
import { SilentMonitoring } from "@/entities/SilentMonitoring/ui/SilentMonitoring";
import useTranslation from "@/utils/hooks/useTranslation";
import { Helmet } from "react-helmet-async"

export const SilentMonitoringView = () => {
    const { t } = useTranslation();

    return (
        <SilentMonitoringProvider>
            <CallSummaryNewProvider>
                <Helmet>
                    <title>{`${t("silentMonitoring.title")}  – Agent Assist`}</title>
                </Helmet>
                <SilentMonitoring />
            </CallSummaryNewProvider>
        </SilentMonitoringProvider>
    )
}