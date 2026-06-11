import { Container } from "@/components/shared"
import { navigationRoutes } from "@/configs/navigation.config/navigationRoutes"
import useTranslation from "@/utils/hooks/useTranslation"
import { ImPhoneHangUp } from "react-icons/im"
import { Link } from "react-router-dom"

export const EndCall = () => {

    const { t } = useTranslation()

    return (
        <Container className="h-full">
            <div className="h-full flex flex-col items-center justify-center">
                <div className="h-16 w-16 center rounded-lg bg-gray-700"  >
                    <ImPhoneHangUp className="text-white size-10" />
                </div>
                <div className="mt-8 text-center">
                    <h3 className="mb-2">
                        {t("silentMonitoring.endCall.title")}
                    </h3>
                    <Link className="text-primary underline"
                        to={navigationRoutes.agentManagement}
                    >
                        {t("silentMonitoring.endCall.backToAgentManagement")}
                    </Link>
                </div>
            </div>
        </Container>
    )
}