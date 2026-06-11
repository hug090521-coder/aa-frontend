import { useEffect, useState } from "react";
import { useDashboardReportByType } from "../service/homeService";
import { type DashboardReport } from "../types/report.type";

const dashboardId = import.meta.env.VITE_DASHBOARD_ID

const DASHBOARD_LIST = [
    // {
    //     id: "19",
    //     name: "Report 1",
    // },
    {
        id: dashboardId,
        name: "Report",
    },
    // {
    //     id: "28",
    //     name: "Report 3",
    // },
    // {
    //     id: "12",
    //     name: "Report 4",
    // },
    // {
    //     id: "27",
    //     name: "Report 5",
    // },
]

type Dashboard = {
    id: string
    name: string
}

export const useHome = () => {

    // const {
    //     dashboardSelecteds,
    //     setDashboardSelecteds,
    // } = useDashboardStore((state) => state);

    // const [dashboardList, setDashboardList] = useState<Dashboard[]>([])

    // useEffect(() => {
    //     if (dashboardSelecteds.length === 0) {
    //         setDashboardSelecteds([DASHBOARD_LIST[0]])
    //     }
    //     setDashboardList(DASHBOARD_LIST)
    // }, [DASHBOARD_LIST])

    const {
        data: dashboards,
        isLoading,
        isError,
    } = useDashboardReportByType('report');

    const [activeTab, setActiveTab] = useState<string>('');
    const [reportDashboards, setReportDashboards] = useState<DashboardReport[]>(
        [],
    );

    useEffect(() => {
        if (dashboards && dashboards?.length > 0) {
            setActiveTab(dashboards[0].dashboardId);
            setReportDashboards(
                dashboards
                    .filter((x) => x.active)
                    .sort((a, b) => a.order - b.order),
            );
        }
    }, [dashboards]);



    return {
        isLoading,
        isError,
        activeTab,
        setActiveTab,
        reportDashboards,
        // dashboardList,
        // dashboardSelecteds,
        // setDashboardSelecteds,
    }
}