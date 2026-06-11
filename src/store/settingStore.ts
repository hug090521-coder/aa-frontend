import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"


type SettingState = {
    showAlertPopup: boolean
    setShowAlertPopup: (payload: boolean) => void
}

export const useSettingStore = create<SettingState>()(
    devtools(
        persist(
            (set) => ({
                showAlertPopup: true,
                setShowAlertPopup: (payload) =>
                    set({ showAlertPopup: payload }),
            }),
            { name: 'setting' },
        ),
    ),
)