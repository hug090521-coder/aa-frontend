import { type AxiosError } from 'axios';
import toast from '@/components/ui/toast'
import { Notification } from '@/components/ui';
import { t } from 'i18next';

export type ErrorWithStatusCode = {
    statusCode: number;
    message: string;
};

export const errorHandler = (error: unknown) => {
    // const token = Cookies.get(import.meta.env.VITE_COOKIE_TOKEN);
    // if (!token) return;
    if (error instanceof Error && 'isAxiosError' in error) {
        const axiosError = error as AxiosError<ErrorWithStatusCode>;
        if (axiosError?.response?.data?.message) {
            toast.push(
                <Notification
                    // title={t("errors.title")}
                    type={'danger'}
                >
                    {axiosError.response.data.message}
                </Notification>
            )
        } else {
            toast.push(
                <Notification
                    // title={t("errors.title")}
                    type={'danger'}
                >
                    {axiosError.toString()}
                </Notification>
            )
        }
    }
    if (error instanceof Error) {
        const messages = [...error.message.matchAll(/"message":"(.*?)"/g)].map(
            (match) => match[1],
        );
        messages.forEach((message) => {
            toast.push(
                <Notification
                    // title={t("errors.title")}
                    type={'danger'}
                >
                    {t(`errors.${message}`)}
                </Notification>
            )
        });
    } else {
        toast.push(
            <Notification
                // title={t("errors.title")}
                type={'danger'}
            >
                {t("errors.somethingWentWrong")}
            </Notification>
        )
    }
};
