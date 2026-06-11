import { useRef, useImperativeHandle, forwardRef, useEffect } from 'react'
import AuthContext from './AuthContext'
import appConfig from '@/configs/app.config'
import { useSessionUser, useToken } from '@/store/authStore'
import { apiSignIn, apiSignUp } from '@/services/AuthService'
import { REDIRECT_URL_KEY } from '@/constants/app.constant'
import { useNavigate } from 'react-router-dom'
import type {
    SignInCredential,
    SignUpCredential,
    AuthResult,
    OauthSignInCallbackPayload,
    User,
    Token,
} from '@/@types/auth'
import type { ReactNode } from 'react'
import type { NavigateFunction } from 'react-router-dom'
import { useKeycloak } from '@react-keycloak/web'
import { loginLogEvent, logoutLogEvent } from '@/entities/UserLogging/service/userLoggingService'
import { validateTokenByExp } from '@/lib/utils'
import { jwtDecode } from "jwt-decode";
import { useCreateUserService } from '@/entities/User/service/createUserService'
import { fetchCurrentUser } from '@/entities/User/service/userService'
import AxiosBase from '@/services/axios/AxiosBase'
import useFcmTokenStore from '@/store/fcmTokenStore'

type AuthProviderProps = { children: ReactNode }

export type IsolatedNavigatorRef = {
    navigate: NavigateFunction
}

const userEmpty = {
    userId: '',
    avatar: '',
    userName: '',
    email: '',
    authority: [],
    firstName: '',
    lastName: '',
};

const IsolatedNavigator = forwardRef<IsolatedNavigatorRef>((_, ref) => {
    const navigate = useNavigate()

    useImperativeHandle(
        ref,
        () => {
            return {
                navigate,
            }
        },
        [navigate],
    )

    return <></>
})

function AuthProvider({ children }: AuthProviderProps) {
    const signedIn = useSessionUser((state) => state.session.signedIn)
    const user = useSessionUser((state) => state.user)
    const setUser = useSessionUser((state) => state.setUser)
    const setSessionSignedIn = useSessionUser(
        (state) => state.setSessionSignedIn,
    )
    const { keycloak } = useKeycloak();
    const { token, setToken } = useToken()

    const {
        mutateAsync: mutateAsyncCreateUser,
    } = useCreateUserService();

    // const authenticated = useMemo(() => {
    //     if (keycloak.token) {
    //         const decoded = keycloak.tokenParsed as any;
    //         if (validateTokenByExp(decoded.exp)) {
    //             setToken(keycloak.token);
    //             return true;
    //         } else {
    //             setToken('')
    //             keycloak.logout();
    //             return false;
    //         }
    //     } else {
    //         // return false;
    //         return Boolean(token && signedIn);
    //     }

    // }, [keycloak.authenticated, keycloak.token, token, signedIn])

    // console.log('authenticated = ', authenticated);

    const authenticated = Boolean(token && signedIn)


    const navigatorRef = useRef<IsolatedNavigatorRef>(null)

    useEffect(() => {
        if (keycloak.token && keycloak.authenticated) {
            const decoded = keycloak.tokenParsed as any;
            if (validateTokenByExp(decoded.exp)) {
                setToken(keycloak.token);
                setSessionSignedIn(true);
                const userInfo = keycloak.tokenParsed;
                const email = userInfo?.email;

                // if (!user.userId) {
                //     setUser({
                //         ...user,
                //         email,
                //         userName: email,
                //         firstName: userInfo?.given_name,
                //         lastName: userInfo?.family_name,
                //     });
                // }
                setUser({
                    email,
                    userName: email,
                    // userId: email,
                    firstName: userInfo?.given_name,
                    lastName: userInfo?.family_name,
                    avatar: userInfo?.picture,
                    // authority: [],
                });
                mutateAsyncCreateUser({
                    email,
                    roleIds: [],
                    firstName: userInfo?.given_name,
                    lastName: userInfo?.family_name,
                    username: email
                }).finally(() => {
                    loginLogEvent(email, "Keycloak");
                })
                redirect();
            } else {
                setUser(userEmpty);
                setToken('')
                keycloak.logout();
                setSessionSignedIn(false);
            }
        } else {
            if (token) {
                const decoded = jwtDecode(token as string);
                if (!validateTokenByExp(decoded.exp)) {
                    setToken('')
                    keycloak.logout();
                    setSessionSignedIn(false);
                }
            }
        }
    }, [keycloak.token, keycloak.authenticated])

    useEffect(() => {
        if (authenticated) {
            fetchCurrentUser().then(data => {
                if (data?.id) {
                    setUser({
                        // ...user,
                        userId: data.id
                    });
                }
            })
        }
    }, [token, signedIn, authenticated])

    const redirect = () => {
        const search = window.location.search
        const params = new URLSearchParams(search)
        const redirectUrl = params.get(REDIRECT_URL_KEY)

        // navigatorRef.current?.navigate(
        //     redirectUrl ? redirectUrl : appConfig.authenticatedEntryPath,
        // )
        if (redirectUrl) {
            navigatorRef.current?.navigate(redirectUrl);
        }

    }

    const handleSignIn = (tokens: Token, user?: User) => {
        setToken(tokens.accessToken)
        setSessionSignedIn(true)
        if (user) {
            setUser(user)
        }
    }

    const handleSignOut = () => {
        keycloak.logout();
        keycloak.clearToken();
        setToken('')
        setUser(userEmpty)
        setSessionSignedIn(false)
        logoutLogEvent(user.email || "")
    }

    const handleRemoveToken = async () => {
        await AxiosBase.post('/api/notifications/remove-token', { token: useFcmTokenStore.getState().fcmToken });
    }

    const signIn = async (values: SignInCredential): AuthResult => {
        try {
            const resp = await apiSignIn(values)
            if (resp) {
                handleSignIn({ accessToken: resp.token }, resp.user)
                redirect()
                return {
                    status: 'success',
                    message: '',
                }
            }
            return {
                status: 'failed',
                message: 'Unable to sign in',
            }
            // eslint-disable-next-line  @typescript-eslint/no-explicit-any
        } catch (errors: any) {
            return {
                status: 'failed',
                message: errors?.response?.data?.message || errors.toString(),
            }
        }
    }

    const signUp = async (values: SignUpCredential): AuthResult => {
        try {
            const resp = await apiSignUp(values)
            if (resp) {
                handleSignIn({ accessToken: resp.token }, resp.user)
                redirect()
                return {
                    status: 'success',
                    message: '',
                }
            }
            return {
                status: 'failed',
                message: 'Unable to sign up',
            }
            // eslint-disable-next-line  @typescript-eslint/no-explicit-any
        } catch (errors: any) {
            return {
                status: 'failed',
                message: errors?.response?.data?.message || errors.toString(),
            }
        }
    }

    const signOut = async () => {
        try {
            // await apiSignOut()
        } finally {
            await handleRemoveToken()
            handleSignOut()
            navigatorRef.current?.navigate(appConfig.unAuthenticatedEntryPath)
        }
    }
    const oAuthSignIn = (
        callback: (payload: OauthSignInCallbackPayload) => void,
    ) => {
        callback({
            onSignIn: handleSignIn,
            redirect,
        })
    }

    return (
        <AuthContext.Provider
            value={{
                authenticated,
                user,
                signIn,
                signUp,
                signOut,
                oAuthSignIn,
            }}
        >
            {children}
            <IsolatedNavigator ref={navigatorRef} />
        </AuthContext.Provider>
    )
}

IsolatedNavigator.displayName = 'IsolatedNavigator'

export default AuthProvider
