import type { CommonProps } from '@/@types/common'
import useAuthority from '@/utils/hooks/useAuthority'

interface AuthorityCheckProps extends CommonProps {
    userAuthority: string[]
    authority: string[]
}

const AuthorityCheck = (props: AuthorityCheckProps) => {
    const { userAuthority = [], authority = [], children } = props

    const roleMatched = useAuthority(userAuthority, authority)

    if (!userAuthority || userAuthority?.length === 0) {
        return null;
    }

    return <>{roleMatched ? children : null}</>
}

export default AuthorityCheck
