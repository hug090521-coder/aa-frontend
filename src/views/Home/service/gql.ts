import { gql } from 'graphql-request';

export const GET_DASHBOARD_REPORT_BY_TYPE = gql`
	query DashboardReports($type: String!) {
		dashboardReports(type: $type) {
			id
			dashboardId
			name
			active
			order
			type
		}
	}
`;