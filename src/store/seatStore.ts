import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"

type SeatState = {
    currentWorkingId: string
    setCurrentWorkingId: (payload: string) => void
    currentCallId: string
    setCurrentCallId: (payload: string) => void
}

export const useSeatStore = create<SeatState>()(
    devtools(
        persist(
            (set) => ({
                currentWorkingId: "",
                currentCallId: "",
                setCurrentWorkingId: (payload) =>
                    set({ currentWorkingId: payload }),
                setCurrentCallId: (payload) =>
                    set({ currentCallId: payload }),
            }),
            { name: 'seatInfo' },
        ),
    ),
)