import { TOKEN_NAME_IN_STORAGE, TOKEN_TYPE } from "@/constants/api.constant";
import { VITE_BASE_URL } from "@/constants/env.constant";
import cookiesStorage from "@/utils/cookiesStorage";
import axios from 'axios'
import { requestNotificationPermission } from "./firebase";
import useFcmTokenStore from "@/store/fcmTokenStore";


export async function registerTokenFcm() {

    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
        console.warn('Push notification không được hỗ trợ bởi trình duyệt này.');
        return;
    }

    const fcmToken = await requestNotificationPermission();
    if (fcmToken) {
        console.log('FCM Token:', fcmToken);
        useFcmTokenStore.setState({ fcmToken });
        // Gửi subscription mới về server
        axios.create({
            baseURL: VITE_BASE_URL,
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/json',
                Authorization: `${TOKEN_TYPE}${cookiesStorage.getItem(TOKEN_NAME_IN_STORAGE)}`,
            },
        })
            .post(`/api/notifications/register-token`, JSON.stringify({ token: fcmToken }))
            .then(() => {
                console.log('✅ Push notification subscription đã gửi về server.');
            })
            .catch((error) => {
                console.error('❌ Lỗi khi gửi subscription về server:', error);
            });
    }
}
