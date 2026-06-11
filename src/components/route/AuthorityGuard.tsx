import { useCurrentUser } from '@/entities/User/service/userService'
import useAuthority from '@/utils/hooks/useAuthority'
import { type PropsWithChildren } from 'react'
import { Navigate } from 'react-router-dom'
import Loading from '../shared/Loading'

type AuthorityGuardProps = PropsWithChildren<{
    userAuthority?: string[]
    authority?: string[]
}>

const AuthorityGuard = (props: AuthorityGuardProps) => {
    const { authority = [], children } = props

    const {
        data: currentUser,
        isLoading
    } = useCurrentUser();
    const userAuthority = currentUser?.permissions || [];

    const roleMatched = useAuthority(userAuthority, authority, true)
    if (isLoading) {
        return <div className="flex flex-auto flex-col h-[100vh]">
            <Loading loading={true} />
        </div>
    }

    return <>{roleMatched ? children : <Navigate to="/access-denied" />}</>
}

export default AuthorityGuard
