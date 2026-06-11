import { lazy } from 'react'
import authRoute from './authRoute'
import othersRoute from './othersRoute'
import type { Routes } from '@/@types/routes'
import { navigationRoutes } from '../navigation.config/navigationRoutes'
import { PermissionCode } from '@/@types/users'
import { translateKeyRoutes } from './translateKeyRoute'

export const publicRoutes: Routes = [...authRoute]

export const protectedRoutes: Routes = [
    {
        key: 'home',
        path: navigationRoutes.home,
        component: lazy(() =>
            import('@/views/Home').then((module) => ({
                default: module.HomeView,
            })),
        ),
        translateKey: translateKeyRoutes.home,
        authority: [PermissionCode.VIEW_DASHBOARD],
    },
    {
        key: 'agentManagement',
        path: '/agent-management',
        component: lazy(() =>
            import('@/views/AgentManagement').then((module) => ({
                default: module.AgentManagement,
            })
            )),
        translateKey: translateKeyRoutes.agentManagement,
        authority: [PermissionCode.ALL_LIVE_MONITORING],
    },
    {
        key: 'cmWorking',
        path: '/cm-working',
        component: lazy(() =>
            import('@/views/AgentWorkspace/CmWorkingPage')
        ),
        // component: lazy(() =>
        //     import('@/views/CMWorking').then((module) => ({
        //         default: module.CMWorkingView,
        //     }))),
        translateKey: translateKeyRoutes.cmWorking,
        authority: [PermissionCode.CM_WORKING],
    },
    {
        key: 'genesisCallback',
        path: 'auth/genesis/callback',
        component: lazy(() =>
            import('@/views/AgentWorkspace/GenesisCallback')
        ),
        authority: [PermissionCode.CM_WORKING],
    },
    {
        key: 'config',
        path: '/config',
        component: lazy(() =>
            import('@/views/Config').then((module) => ({
                default: module.ConfigView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.setting.title,
        translateKey: translateKeyRoutes.setting.config,
        authority: [PermissionCode.MANAGE_CONFIG],
    },
    {
        key: 'notification',
        path: '/notification',
        component: lazy(() =>
            import('@/views/Notification').then((module) => ({
                default: module.NotificationView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.setting.title,
        translateKey: translateKeyRoutes.setting.notification,
        authority: [PermissionCode.VIEW_NOTIFICATION_LIST],
    },
    {
        key: 'advanceGroup.userManagement.group',
        path: navigationRoutes.userGroup,
        component: lazy(() =>
            import('@/views/Users/UserGroupView').then((module) => ({
                default: module.UserGroupView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.userManagement.title,
        translateKey: translateKeyRoutes.userManagement.groups,
        authority: [PermissionCode.VIEW_TEAM_LIST],
    },
    {
        key: 'advanceGroup.userManagement.user',
        path: navigationRoutes.users,
        component: lazy(() =>
            import('@/views/Users/UserView').then((module) => ({
                default: module.UserView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.userManagement.title,
        translateKey: translateKeyRoutes.userManagement.users,
        authority: [PermissionCode.VIEW_USER_LIST],
    },
    {
        key: 'advanceGroup.userManagement.userRole',
        path: navigationRoutes.userRoles,
        component: lazy(() =>
            import('@/views/Users/UserRoleView').then((module) => ({
                default: module.UserRoleView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.userManagement.title,
        translateKey: translateKeyRoutes.userManagement.userRole,
        authority: [PermissionCode.VIEW_ROLE_LIST],
    },
    {
        key: 'advanceGroup.userManagement.userLogging',
        path: navigationRoutes.userLogging,
        component: lazy(() =>
            import('@/views/Users/UserLoggingView').then((module) => ({
                default: module.UserLoggingView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.userManagement.title,
        translateKey: translateKeyRoutes.userManagement.userLogging,
        authority: [PermissionCode.VIEW_AUTH_LOG],
    },
    {
        key: 'knowledgeBase',
        path: navigationRoutes.knowledgeBase,
        component: lazy(() =>
            import('@/views/KnowledgeBase').then((module) => ({
                default: module.KnowledgeBaseView,
            })),
        ),
        translateKey: translateKeyRoutes.knowledgeBase,
        authority: [PermissionCode.VIEW_KNOWLEDGE_BASE],
    },
    {
        key: 'recording',
        path: '/recording',
        component: lazy(() =>
            import('@/views/Recording').then((module) => ({
                default: module.RecordingDashboard,
            })
            )),
        authority: [PermissionCode.VIEW_RECORDING_SIMULATION],
    },
    {
        key: 'summaryTemplate',
        path: navigationRoutes.summaryTemplate,
        component: lazy(() =>
            import('@/views/SummaryTemplate').then((module) => ({
                default: module.SummaryTemplateView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.setting.title,
        translateKey: translateKeyRoutes.setting.summaryTemplate,
        authority: [PermissionCode.VIEW_SUMMARY_TEMPLATE],
    },
    {
        key: 'seats-setting',
        path: navigationRoutes.editSeat,
        component: lazy(() =>
            import('@/views/SettingSeatMap').then((module) => ({
                default: module.SettingSeatMapView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.setting.title,
        translateKey: translateKeyRoutes.setting.editSeat,
        authority: [PermissionCode.VIEW_LAYOUT],
    },
    {
        key: 'ai-guidance',
        path: navigationRoutes.aiGuidance,
        component: lazy(() =>
            import('@/views/AIGuidance').then((module) => ({
                default: module.AIGuidanceView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.setting.title,
        translateKey: translateKeyRoutes.setting.aiGuidance,
        authority: [PermissionCode.VIEW_AI_GUIDANCE],
    },
    {
        key: 'callHistory',
        path: navigationRoutes.callHistory,
        component: lazy(() =>
            import('@/views/CallHistory').then((module) => ({
                default: module.CallHistoryView,
            })),
        ),
        translateKey: translateKeyRoutes.callHistory,
        authority: [PermissionCode.VIEW_CALL_LIST],
    },
    {
        key: 'callHistoryDetail',
        path: navigationRoutes.callHistoryDetail(':callId'),
        component: lazy(() =>
            import('@/views/CallHistoryDetail').then((module) => ({
                default: module.CallHistoryDetailView,
            })),
        ),
        translateKey: translateKeyRoutes.callHistoryDetail,
        authority: [PermissionCode.VIEW_CALL_DETAILS],
    },
    {
        key: 'aiChecklist',
        path: navigationRoutes.aiChecklist,
        component: lazy(() =>
            import('@/views/AIChecklist').then((module) => ({
                default: module.AIChecklistView,
            })),
        ),
        translateKeyParent: translateKeyRoutes.setting.title,
        translateKey: translateKeyRoutes.setting.aiChecklist,
        authority: [PermissionCode.VIEW_AI_CHECKLIST],
    },
    {
        key: 'silentMonitoring',
        path: navigationRoutes.silentMonitoring,
        component: lazy(() =>
            import('@/views/SilentMonitoring').then((module) => ({
                default: module.SilentMonitoringView,
            })),
        ),
        translateKey: translateKeyRoutes.silentMonitoring,
        authority: [PermissionCode.ALL_LIVE_MONITORING],
    },
    {
        key: 'silentMonitoringDetail',
        path: navigationRoutes.silentMonitoringDetail(':callId'),
        component: lazy(() =>
            import('@/views/SilentMonitoring').then((module) => ({
                default: module.SilentMonitoringView,
            })),
        ),
        translateKey: translateKeyRoutes.silentMonitoringDetail,
        authority: [PermissionCode.ALL_LIVE_MONITORING],
    },
    // ...othersRoute,
]

export const otherRoutes: Routes = [...othersRoute];