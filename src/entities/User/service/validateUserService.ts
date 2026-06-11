import AxiosBase from '@/services/axios/AxiosBase';
import { useMutation } from '@tanstack/react-query';

export interface ValidateUsersRequest {
    emails: string[];
}

export interface ValidateUserResult {
    email: string;
    exists: boolean;
    enabled: boolean | null;
    status: string;
}

export interface ValidateUsersResponse {
    success: boolean;
    totalChecked: number;
    results: ValidateUserResult[];
    message: string;
}

export const validateUsersBulk = async (emails: string[]): Promise<ValidateUsersResponse> => {
    const emailsQuery = emails.join(',');
    const response = await AxiosBase.get<ValidateUsersResponse>(
        `/auth/validate-users-bulk?emails=${emailsQuery}`
    );
    return response.data;
};

export const useValidateUsersBulk = () => {
    return useMutation({
        mutationFn: validateUsersBulk,
    });
};
