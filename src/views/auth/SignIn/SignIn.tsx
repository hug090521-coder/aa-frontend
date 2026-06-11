import Logo from '@/components/template/Logo'
import Alert from '@/components/ui/Alert'
import OauthSignIn from './components/OauthSignIn'
import useTimeOutMessage from '@/utils/hooks/useTimeOutMessage'
import useTranslation from '@/utils/hooks/useTranslation'
import LanguageSelector from '@/components/shared/LanguageSelector'
import { useThemeStore } from '@/store/themeStore'

type SignInProps = {
    signUpUrl?: string
    forgetPasswordUrl?: string
    disableSubmit?: boolean
}

export const SignInBase = ({
    signUpUrl = '/sign-up',
    forgetPasswordUrl = '/forgot-password',
    disableSubmit,
}: SignInProps) => {
    const [message, setMessage] = useTimeOutMessage()
    const { t } = useTranslation()
    const mode = useThemeStore(state => state.mode)

    return (
        <>
            <div className="mb-8">
                <Logo type="streamline" mode={mode} imgClass="mx-auto" logoWidth={60} />
            </div>
            
            <div className="mb-6 flex justify-start">
                <LanguageSelector showLabel={false} size="sm" />
            </div>
            
            <div className="mb-10">
                <h2 className="mb-2">{t('auth.signIn.welcome')}</h2>
                <p className="font-semibold heading-text">
                    {t('auth.signIn.subtitle')}
                </p>
            </div>
            {message && (
                <Alert showIcon className="mb-4" type="danger">
                    <span className="break-all">{message}</span>
                </Alert>
            )}
            
            <div className="mt-8">
                <OauthSignIn
                    disableSubmit={disableSubmit}
                    setMessage={setMessage}
                />
            </div>
        </>
    )
}

const SignIn = () => {
    return <SignInBase />
}

export default SignIn
