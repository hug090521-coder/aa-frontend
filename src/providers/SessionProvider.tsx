import { keycloak } from '@/auth/keycloak.js';
import { ReactKeycloakProvider } from '@react-keycloak/web';
import { type FC, type PropsWithChildren } from 'react';

export const SessionProvider: FC<PropsWithChildren<unknown>> = ({
	children,
}) => {
	return (
		<ReactKeycloakProvider
			initOptions={{
				onLoad: 'check-sso',
				checkLoginIframe: false, // Tắt iframe để tránh kiểm tra không cần thiết
				// onLoad: 'login-required',
			}}
			authClient={keycloak}
			autoRefreshToken
		>
			{children}
		</ReactKeycloakProvider>
	);
};
