import Loading from "@/components/shared/Loading";
import { useCreateUserService } from "@/entities/User/service/createUserService";
import { useSessionUser, useToken } from "@/store/authStore";
import { useKeycloak } from "@react-keycloak/web";
import { useEffect } from "react";


const KeycloakCallback = () => {
    const { keycloak } = useKeycloak();
    const {
        mutateAsync: mutateAsyncCreateUser,
    } = useCreateUserService();

    const setUser = useSessionUser((state) => state.setUser)
    const setSessionSignedIn = useSessionUser((state) => state.setSessionSignedIn)
    const { setToken } = useToken()

    useEffect(() => {
        if (keycloak.authenticated && keycloak.token) {
            setToken(keycloak.token);
            setSessionSignedIn(true);
            // const userInfo = keycloak.tokenParsed;
            // const email = userInfo?.email;
            // setUser({
            //     email,
            //     userName: email,
            //     authority: [AGENT, ADMIN, OPERATOR, USER],
            //     userId: email,
            //     firstName: userInfo?.given_name,
            //     lastName: userInfo?.family_name,
            //     avatar: ''
            // });
            // mutateAsyncCreateUser({
            //     email,
            //     roleIds: [],
            //     firstName: userInfo?.given_name,
            //     lastName: userInfo?.family_name,
            //     username: email
            // }).finally(() => {
            //     loginLogEvent(email, "Keycloak");
            // })
        }
    }, [keycloak.token, keycloak.authenticated]);

    // if (!initialized) {
    //     return <div className="flex flex-auto flex-col h-[100vh]">
    //         <Loading loading={true} />
    //     </div>
    // }

    return <div className="flex flex-auto flex-col h-[100vh]">
        <Loading loading={true} />
    </div>
};

export default KeycloakCallback;