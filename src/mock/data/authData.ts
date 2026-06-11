import { ADMIN, AGENT, OPERATOR, USER } from "@/constants/roles.constant";

export const signInUserData = [
    {
        id: '21',
        avatar: '',
        userName: 'John Doe',
        email: 'admin-01@ecme.com',
        authority: [ADMIN, USER, OPERATOR, AGENT],
        password: '123Qwe',
        accountUserName: 'admin',
    },
]
