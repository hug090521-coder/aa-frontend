import { TOKEN_NAME_IN_STORAGE, TOKEN_TYPE } from '@/constants/api.constant';
import cookiesStorage from '@/utils/cookiesStorage';
import { GraphQLClient } from 'graphql-request';

export const graphClient = new GraphQLClient(
	`${import.meta.env.VITE_BASE_URL}/graphql`,
	{
		headers: () => ({
			Authorization: `${TOKEN_TYPE}${cookiesStorage.getItem(TOKEN_NAME_IN_STORAGE)}`,
		}),
	},
);
