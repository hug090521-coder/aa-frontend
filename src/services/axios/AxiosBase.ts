import axios from 'axios'
import AxiosResponseIntrceptorErrorCallback from './AxiosResponseIntrceptorErrorCallback'
import type { AxiosError } from 'axios'
import { TOKEN_NAME_IN_STORAGE, TOKEN_TYPE } from '@/constants/api.constant'
import cookiesStorage from '@/utils/cookiesStorage'

const AxiosBase = axios.create({
    timeout: 60000,
    baseURL: `${import.meta.env.VITE_BASE_URL}`,
    // baseURL: `https://voicegate-assist.namitech.net${appConfig.apiPrefix}`,
    headers: {
        'Access-Control-Allow-Origin': '*',
        Accept: 'application/json',
        'Content-Type': 'application/json',
        // Authorization: `${TOKEN_TYPE}${cookiesStorage.getItem(TOKEN_NAME_IN_STORAGE)}`,
    },
})

AxiosBase.interceptors.request.use(
    (config) => {
        // return AxiosRequestIntrceptorConfigCallback(config)
        config.headers.Authorization =`${TOKEN_TYPE}${cookiesStorage.getItem(TOKEN_NAME_IN_STORAGE)}`;
        return config;
    },
    (error) => {
        return Promise.reject(error)
    },
)

AxiosBase.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        AxiosResponseIntrceptorErrorCallback(error)
        return Promise.reject(error)
    },
)

// AxiosBase.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config;
    
//     if (error.response?.status === 401 && !originalRequest._retry) {
//       originalRequest._retry = true;
      
//       // Đợi một chút để token có thể được set
//       await new Promise(resolve => setTimeout(resolve, 1000));
      
//       const token = localStorage.getItem('token') || sessionStorage.getItem('token');
//       if (token) {
//         originalRequest.headers.Authorization = `Bearer ${token}`;
//         return AxiosBase(originalRequest);
//       }
//     }
    
//     return Promise.reject(error);
//   }
// );

export default AxiosBase
