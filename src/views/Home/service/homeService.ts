import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { GET_DASHBOARD_REPORT_BY_TYPE } from './gql';
import { graphClient } from '@/services/graphql/graphqlClient';
import { type DashboardReportResponse } from '../types/report.type';

export const dashboardReportQueryKey = 'dashboardReport';

export const useDashboardReportByType = (type: string) =>
    useQuery({
        queryKey: [dashboardReportQueryKey, type],
        queryFn: () => fetchDashboardReportByType(type),
        placeholderData: keepPreviousData,
    });

export const fetchDashboardReportByType = async (type: string) => {
    const response = await graphClient.request<DashboardReportResponse>(
        GET_DASHBOARD_REPORT_BY_TYPE,
        { type },
    );
    return response.dashboardReports;
};
