export type UserRole = "USER" | "SUPER_ADMIN";
export type OrgRole = "ORG_OWNER" | "ORG_ADMIN" | "ORG_MEMBER";
export type WorkspaceRole = "ADMIN" | "MEMBER" | "VIEWER";
export type ColumnCategory = "TODO" | "IN_PROGRESS" | "DONE";
export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface IApiResponse<T> {
	success: boolean;
	statusCode: number;
	message: string;
	data: T;
}

export interface IUserSummary {
	id: string;
	name: string;
	email: string;
	avatar: string | null;
}

export interface IOrgMembership {
	id: string;
	organizationId: string;
	userId: string;
	role: OrgRole;
	joinedAt: string;
	organization: {
		id: string;
		name: string;
		slug: string;
		logoUrl: string | null;
	};
}

export interface IWorkspaceMembership {
	id: string;
	workspaceId: string;
	userId: string;
	role: WorkspaceRole;
	joinedAt: string;
	workspace: {
		id: string;
		name: string;
		slug: string;
		organizationId: string;
	};
}

export interface IUser {
	id: string;
	name: string;
	email: string;
	role: UserRole;
	phone?: string | null;
	avatar?: string | null;
	emailVerified?: boolean;
	orgMemberships?: IOrgMembership[];
	workspaceMemberships?: IWorkspaceMembership[];
}

export interface IOrganization {
	id: string;
	name: string;
	slug: string;
	logoUrl: string | null;
	createdAt: string;
	myRole?: OrgRole;
	_count?: {
		members: number;
		workspaces: number;
	};
}

export interface IWorkspace {
	id: string;
	organizationId: string;
	name: string;
	slug: string;
	description: string | null;
	createdAt: string;
	myRole?: WorkspaceRole;
	_count?: {
		members: number;
		projects?: number;
	};
}

export interface IWorkflowColumn {
	id: string;
	projectId: string;
	name: string;
	category: ColumnCategory;
	color: string | null;
	position: number;
}

export interface IProject {
	id: string;
	workspaceId: string;
	name: string;
	key: string;
	description: string | null;
	issueSeq: number;
	isArchived: boolean;
	columns: IWorkflowColumn[];
	createdAt: string;
}

export interface ITask {
	id: string;
	projectId: string;
	columnId: string;
	key: string;
	title: string;
	description: string | null;
	priority: TaskPriority;
	position: number;
	dueDate: string | null;
	completedAt: string | null;
	reporterId: string;
	assigneeId: string | null;
	column: IWorkflowColumn;
	reporter: IUserSummary;
	assignee: IUserSummary | null;
	createdAt: string;
	updatedAt: string;
}

export interface ITaskComment {
	id: string;
	taskId: string;
	authorId: string;
	body: string;
	author: IUserSummary;
	createdAt: string;
	updatedAt: string;
}

export interface ITaskAttachment {
	id: string;
	taskId: string;
	uploadedById: string;
	fileName: string;
	fileUrl: string;
	mimeType: string;
	fileSize: number;
	uploadedBy: IUserSummary;
	createdAt: string;
}

export interface IActivityLog {
	id: string;
	taskId: string;
	actorId: string;
	action: string;
	metadata: Record<string, unknown> | null;
	actor: IUserSummary;
	createdAt: string;
}

export interface INotification {
	id: string;
	userId: string;
	title: string;
	message: string;
	linkUrl: string | null;
	isRead: boolean;
	createdAt: string;
}

export interface IMemberWorkload {
	user: IUserSummary;
	role: WorkspaceRole;
	assignedCount: number;
	completedCount: number;
	overdueCount: number;
	completionRate: number;
}

export interface IWorkspaceMemberRow {
	id: string;
	userId: string;
	role: WorkspaceRole;
	joinedAt: string;
	user: IUserSummary;
}

export interface ITaskDetail extends ITask {
	project: {
		id: string;
		name: string;
		key: string;
		workspaceId: string;
	};
	activities: IActivityLog[];
}

export interface IAnalyticsMetrics {
	summary: {
		totalTasks: number;
		todoTasks: number;
		inProgressTasks: number;
		completedTasks: number;
		overdueTasks: number;
		unassignedTasks: number;
		completionRate: number;
	};
	byCategory: Record<ColumnCategory, number>;
	byPriority: Record<TaskPriority, number>;
	memberWorkload: IMemberWorkload[];
	weeklyThroughput: Array<{ date: string; completedCount: number }>;
}

export interface IWorkspaceAnalytics extends IAnalyticsMetrics {
	workspaceId: string;
	totalProjects: number;
	totalMembers: number;
}

export interface IProjectAnalytics extends IAnalyticsMetrics {
	project: {
		id: string;
		name: string;
		key: string;
		workspaceId: string;
	};
	byColumn: Array<{
		id: string;
		name: string;
		category: ColumnCategory;
		color: string | null;
		taskCount: number;
	}>;
}
