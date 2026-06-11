ARG PLATFORM=linux/arm64/v8

FROM node:20-alpine as builder

# Tăng heap (có thể nâng lên 6144/8192 nếu máy đủ RAM)
ENV NODE_OPTIONS=--max-old-space-size=4096

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
RUN corepack prepare pnpm@9.15.0 --activate

ARG VITE_BASE_URL=https://voicegate-assist.namitech.net
ARG VITE_DASHBOARD_URL=https://voicegate-report.namisense.ai
ARG VITE_DASHBOARD_ID=7c64adcc-b5fb-4d8c-80d3-c5a517ba4b81
ARG VITE_KEYCLOAK_URL=https://id.namitech.net
ARG VITE_KEYCLOAK_CLIENT_ID=agent-assist
ARG VITE_KEYCLOAK_REALM=namitech
ARG SENTRY_AUTH_TOKEN=
ARG VITE_FIREBASE_API_KEY=AIzaSyAGcY16G_k848Ct5_X05pYxOCCDt4hwwRw
ARG VITE_FIREBASE_TOKEN_VAPID_KEY=BP8W9Ms_2_SZjjYQ86Vheua4pmODzhJWfMoMTT1Pva2YeVCx9PgZAijHFOnUVxe8pPdT0mrPBFFXztmplD-Rr6U
# RUN echo ${VITE_API_URL}

WORKDIR /app

# RUN npm install -g pnpm

COPY . ./

RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile

RUN NODE_ENV=production SENTRY_AUTH_TOKEN=$SENTRY_AUTH_TOKEN VITE_BASE_URL=$VITE_BASE_URL VITE_DASHBOARD_URL=$VITE_DASHBOARD_URL VITE_DASHBOARD_ID=$VITE_DASHBOARD_ID VITE_KEYCLOAK_URL=$VITE_KEYCLOAK_URL VITE_KEYCLOAK_CLIENT_ID=$VITE_KEYCLOAK_CLIENT_ID VITE_KEYCLOAK_REALM=$VITE_KEYCLOAK_REALM VITE_FIREBASE_API_KEY=$VITE_FIREBASE_API_KEY VITE_FIREBASE_TOKEN_VAPID_KEY=$VITE_FIREBASE_TOKEN_VAPID_KEY pnpm build

FROM --platform=${PLATFORM} nginx:alpine as runner

COPY --from=builder /app/dist /usr/share/nginx/html

COPY config/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]