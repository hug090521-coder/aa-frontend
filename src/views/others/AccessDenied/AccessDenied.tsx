import Container from '@/components/shared/Container'
import SpaceSignBoard from '@/assets/svg/SpaceSignBoard'
import { useTranslation } from 'react-i18next'
import { useLocation } from 'react-router-dom'
import { useToken } from '@/store/authStore'
import { jwtDecode } from 'jwt-decode'
import { useMemo } from 'react'
import { validateTokenByExp } from '@/lib/utils'

const AccessDenied = () => {
    const { t } = useTranslation()
    const location = useLocation();
    const { token } = useToken()
    const isSessionExpired = useMemo(() => {
        if(token){
            const decoded = jwtDecode(token as string);
            return !validateTokenByExp(decoded.exp)
        }
        return false
    },[token])
    const searchParams = new URLSearchParams(location.search);
    const reason = searchParams.get("reason");

    return (
        <Container className="h-full">
            <div className="h-full flex flex-col items-center justify-center">
                <SpaceSignBoard height={280} width={280} />
                <div className="mt-10 text-center">
                    <h3 className="mb-2">{isSessionExpired ? t('common.sessionExpired') : t("common.accessDenied") }</h3>
                    <p className="text-base">
                        {isSessionExpired ? t('common.accessDeniedDescription') :(reason === "concurrent-limit" ? t("common.agentAccessLimited") : t("common.contactAdmin"))}
                    </p>
                </div>
            </div>
        </Container>
    )
}

export default AccessDenied
