export type DashboardReport = {
    id: string;
    dashboardId: string;
    name: string;
    active: boolean;
    order: number;
    type: string;
};

export type DashboardReportResponse = {
    dashboardReports: DashboardReport[];
};
