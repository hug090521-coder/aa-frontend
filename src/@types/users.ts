import { type UserGroup } from "@/entities/UserGroup/types/user-group";

export type User = {
	id: string;
	firstName: string | null;
	lastName: string | null;
	avatarUrl: string | null;
	username: string;
	email: string;
	status: string;
	roles: Role[];
	roleIds: string[];
	permissions?: PermissionCode[];
	refId?: string;
	groupIds?: string[];
	groups: UserGroup[]
	specialTracking: boolean;
	// lastCall: TCall;
	extension?: string;
	statusGenesys?: string;
	genesysData?: TCurrentGenesysStatus;
	statusChangedTime?: number;
	lastCallTime?: number;
	receiveAlertPopup?: boolean;
};

export type Role = {
	id: string;
	name: string;
	code: string;
	permissions?: PermissionCode[];
};

export const RoleCodes = {
	SUPER_ADMIN: 'SUPER_ADMIN',
	CM: 'CM',
	Agent: 'Agent',
	Supervisor: 'Supervisor',
	SV: 'SV',
	QA: 'QA',
	Head: 'Head',
	Admin: 'Admin',
}

export enum PermissionCode {
	// Dashboard
	VIEW_DASHBOARD = 'VIEW_DASHBOARD',

	CM_WORKING = 'CM_WORKING',
	ASK_GENAI = 'ASK_GENAI',

	// knowledge-base
	VIEW_KNOWLEDGE_BASE = 'VIEW_KNOWLEDGE_BASE',
	ADD_NEW_KNOWLEDGE_BASE = 'ADD_NEW_KNOWLEDGE_BASE',
	EDIT_KNOWLEDGE_BASE = 'EDIT_KNOWLEDGE_BASE',
	EDIT_KNOWLEDGE_PRIORITY = 'EDIT_KNOWLEDGE_PRIORITY',
	DELETE_KNOWLEDGE_BASE = 'DELETE_KNOWLEDGE_BASE',

	// User list
	VIEW_USER_LIST = 'VIEW_USER_LIST',
	EDIT_USER_TEAM = 'EDIT_USER_TEAM',

	// Call detail
	VIEW_CALL_DETAILS = 'VIEW_CALL_DETAILS',
	REPORT_SUMMARY_ERROR = 'REPORT_SUMMARY_ERROR',
	
	EDIT_AUTO_TAGS = 'EDIT_AUTO_TAGS',
	DELETE_AUTO_TAGS = 'DELETE_AUTO_TAGS',

	ADD_MANUAL_TAGS = 'ADD_MANUAL_TAGS',
	EDIT_MANUAL_TAGS = 'EDIT_MANUAL_TAGS',
	DELETE_MANUAL_TAGS = 'DELETE_MANUAL_TAGS',

	ADD_COMMENTS = 'ADD_COMMENTS',
	EDIT_COMMENTS = 'EDIT_COMMENTS',
	DELETE_COMMENTS = 'DELETE_COMMENTS',

	// User - Group
	VIEW_TEAM_LIST = 'VIEW_TEAM_LIST',
	ADD_TEAM = 'ADD_TEAM',
	EDIT_TEAM = 'EDIT_TEAM',
	DELETE_TEAM = 'DELETE_TEAM',

	//user-roles
	VIEW_ROLE_LIST = 'VIEW_ROLE_LIST',
	EDIT_ROLE_PERMISSION = 'EDIT_ROLE_PERMISSION',
	ADD_NEW_USER_ROLE = 'ADD_NEW_USER_ROLE',
	DELETE_USER_ROLE = 'DELETE_USER_ROLE',

	// user log
	VIEW_AUTH_LOG = 'VIEW_AUTH_LOG',

	// config
	MANAGE_CONFIG = 'MANAGE_CONFIG',

	// notification
	READ_NOTIFICATION = 'READ_NOTIFICATION',
	VIEW_NOTIFICATION_LIST = 'VIEW_NOTIFICATION_LIST',
	NOTIFICATION_CONFIG = 'NOTIFICATION_CONFIG',

	// Alert
	VIEW_ALERT_LIST = 'VIEW_ALERT_LIST',
	VIEW_ALERT_POPUP = 'VIEW_ALERT_POPUP',

	// summary-template
	VIEW_SUMMARY_TEMPLATE = 'VIEW_SUMMARY_TEMPLATE',
	SUMMARY_TEMPLATE_CONFIG = 'SUMMARY_TEMPLATE_CONFIG',
	
	CREATE_SUMMARY = 'CREATE_SUMMARY',
	EDIT_SUMMARY = 'EDIT_SUMMARY',

	VIEW_RECORDING_SIMULATION = 'VIEW_RECORDING_SIMULATION',

	// Call history
	VIEW_CALL_LIST = 'VIEW_CALL_LIST',
	EXPORT_CALL_LIST = 'EXPORT_CALL_LIST',

	// AI Guidance
	VIEW_AI_GUIDANCE = 'VIEW_AI_GUIDANCE',
	AI_GUIDANCE_CONFIG = 'AI_GUIDANCE_CONFIG',

	// AI Checklist
	VIEW_AI_CHECKLIST = 'VIEW_AI_CHECKLIST',
	AI_CHECKLIST_CONFIG = 'AI_CHECKLIST_CONFIG',

	// Layout
	VIEW_LAYOUT = 'VIEW_LAYOUT',
	LAYOUT_CONFIG = 'LAYOUT_CONFIG',

	// Settings
	CCU_SETTINGS = 'CCU_SETTINGS',

	// Silent Monitoring
	VIEW_SILENT_MONITORING = 'VIEW_SILENT_MONITORING',
	
	// Live Chat
	LIVE_CHAT = 'LIVE_CHAT',
	ALL_LIVE_MONITORING = 'ALL_LIVE_MONITORING',
	// Wildcard
	ALL = '*',
}