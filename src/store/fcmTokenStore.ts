import { create } from 'zustand';

interface FcmTokenState {
    fcmToken: string | null;
    setFcmToken: (token: string) => void;
    clearFcmToken: () => void;
}

const useFcmTokenStore = create<FcmTokenState>((set) => ({
    fcmToken: null,
    setFcmToken: (token: string) => set({ fcmToken: token }),
    clearFcmToken: () => set({ fcmToken: null }),
}));

export default useFcmTokenStore;

// Sample usage in src/auth/AuthCallback.tsx: