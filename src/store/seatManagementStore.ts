import { create } from "zustand";

type SeatMap = {
    seatMapIdSelected: string;
    setSeatMapIdSelected: (id: string) => void;
}

export const useSeatManagementStore = create<SeatMap>(set => ({
    seatMapIdSelected: '',
    setSeatMapIdSelected: (id: string) => set({ seatMapIdSelected: id })
}))