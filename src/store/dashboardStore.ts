import { create } from "zustand"
import { devtools, persist } from "zustand/middleware"

type Dashboard = {
    id: string
    name: string
}

type DashboardState = {
    dashboardSelecteds: Dashboard[]
    setDashboardSelecteds: (payload: Dashboard[]) => void
}

export const useDashboardStore = create<DashboardState>()(
    devtools(
        persist(
            (set) => ({
                dashboardSelecteds: [],
                setDashboardSelecteds: (payload) =>
                    set({ dashboardSelecteds: payload }),
            }),
            { name: 'dashboardSelecteds' },
        ),
    ),
)