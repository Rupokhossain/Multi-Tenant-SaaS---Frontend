"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type {
	ColumnCategory,
	IApiResponse,
	IProject,
	IProjectAnalytics,
	ITask,
	ITaskAttachment,
	ITaskComment,
	ITaskDetail,
	IWorkflowColumn,
	IWorkspaceMemberRow,
	TaskPriority,
} from "@/types";

export interface IProjectTasksResponse {
	tasks: ITask[];
	meta: { page: number; limit: number; total: number };
}

export function useWorkspaceMembers(workspaceId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["workspace-members", workspaceId],
		enabled: Boolean(user && workspaceId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IWorkspaceMemberRow[]>>(
				`/workspaces/${workspaceId}/members`,
			);
			return res.data.data;
		},
	});
}

export function useProject(projectId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["project", projectId],
		enabled: Boolean(user && projectId),
		queryFn: async () => {
			const res = await api.get<
				IApiResponse<
					IProject & {
						workspace: {
							id: string;
							name: string;
							slug: string;
							organizationId: string;
						};
					}
				>
			>(`/projects/${projectId}`);
			return res.data.data;
		},
	});
}

export function useCreateProject(workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: {
			name: string;
			key: string;
			description?: string;
		}) => {
			const res = await api.post<IApiResponse<IProject>>(
				`/workspaces/${workspaceId}/projects`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: (project) => {
			queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
			queryClient.invalidateQueries({
				queryKey: ["workspace-analytics", workspaceId],
			});
			toast.success(`Project "${project.name}" created with default columns`);
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useUpdateProject(workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			projectId,
			payload,
		}: {
			projectId: string;
			payload: {
				name?: string;
				description?: string | null;
				isArchived?: boolean;
			};
		}) => {
			const res = await api.patch<IApiResponse<IProject>>(
				`/projects/${projectId}`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: (project) => {
			queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
			queryClient.invalidateQueries({ queryKey: ["project", project.id] });
			toast.success("Project updated");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useDeleteProject(workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (projectId: string) => {
			await api.delete(`/projects/${projectId}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
			queryClient.invalidateQueries({
				queryKey: ["workspace-analytics", workspaceId],
			});
			toast.success("Project deleted");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useCreateColumn(projectId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: {
			name: string;
			category?: ColumnCategory;
			color?: string;
		}) => {
			const res = await api.post<IApiResponse<IWorkflowColumn>>(
				`/projects/${projectId}/columns`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["project", projectId] });
			toast.success("Column added");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useUpdateColumn(projectId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			columnId,
			payload,
		}: {
			columnId: string;
			payload: {
				name?: string;
				category?: ColumnCategory;
				color?: string;
			};
		}) => {
			const res = await api.patch<IApiResponse<IWorkflowColumn>>(
				`/projects/${projectId}/columns/${columnId}`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["project", projectId] });
			queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
			toast.success("Column updated");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useReorderColumns(projectId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (columnIds: string[]) => {
			await api.patch(`/projects/${projectId}/columns/reorder`, { columnIds });
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["project", projectId] });
			toast.success("Columns reordered");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useDeleteColumn(projectId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (columnId: string) => {
			await api.delete(`/projects/${projectId}/columns/${columnId}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["project", projectId] });
			toast.success("Column deleted");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useProjectTasks(
	projectId: string | null,
	filters?: {
		searchTerm?: string;
		priority?: TaskPriority | "";
		assigneeId?: string;
		overdue?: boolean;
	},
) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["project-tasks", projectId, filters],
		enabled: Boolean(user && projectId),
		queryFn: async () => {
			const params: Record<string, string> = { limit: "100" };
			if (filters?.searchTerm?.trim()) {
				params.searchTerm = filters.searchTerm.trim();
			}
			if (filters?.priority) params.priority = filters.priority;
			if (filters?.assigneeId) params.assigneeId = filters.assigneeId;
			if (filters?.overdue) params.overdue = "true";

			const res = await api.get<IApiResponse<IProjectTasksResponse>>(
				`/projects/${projectId}/tasks`,
				{ params },
			);
			return res.data.data;
		},
	});
}

export function useCreateTask(projectId: string, workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (payload: {
			title: string;
			description?: string;
			columnId?: string;
			priority?: TaskPriority;
			assigneeId?: string;
			dueDate?: string;
		}) => {
			const res = await api.post<IApiResponse<ITask>>(
				`/projects/${projectId}/tasks`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: (task) => {
			queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
			queryClient.invalidateQueries({ queryKey: ["project", projectId] });
			queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
			queryClient.invalidateQueries({
				queryKey: ["workspace-analytics", workspaceId],
			});
			toast.success(`Task ${task.key} created`);
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useUpdateTask(projectId: string, workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			taskId,
			payload,
		}: {
			taskId: string;
			payload: {
				title?: string;
				description?: string | null;
				priority?: TaskPriority;
				assigneeId?: string | null;
				dueDate?: string | null;
			};
		}) => {
			const res = await api.patch<IApiResponse<ITask>>(
				`/tasks/${taskId}`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: (task) => {
			queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
			queryClient.invalidateQueries({ queryKey: ["task-detail", task.id] });
			queryClient.invalidateQueries({
				queryKey: ["workspace-analytics", workspaceId],
			});
			toast.success(`Task ${task.key} updated`);
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useMoveTask(projectId: string, workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async ({
			taskId,
			targetColumnId,
			position,
		}: {
			taskId: string;
			targetColumnId: string;
			position: number;
		}) => {
			const res = await api.patch<IApiResponse<ITask>>(`/tasks/${taskId}/move`, {
				targetColumnId,
				position,
			});
			return res.data.data;
		},
		onSuccess: (task) => {
			queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
			queryClient.invalidateQueries({ queryKey: ["task-detail", task.id] });
			queryClient.invalidateQueries({
				queryKey: ["workspace-analytics", workspaceId],
			});
			queryClient.invalidateQueries({
				queryKey: ["project-analytics", projectId],
			});
		},
		onError: (err) => {
			queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
			toast.error(getApiErrorMessage(err));
		},
	});
}

export function useDeleteTask(projectId: string, workspaceId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (taskId: string) => {
			await api.delete(`/tasks/${taskId}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["project-tasks", projectId] });
			queryClient.invalidateQueries({
				queryKey: ["workspace-analytics", workspaceId],
			});
			toast.success("Task deleted");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useTaskDetail(taskId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["task-detail", taskId],
		enabled: Boolean(user && taskId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<ITaskDetail>>(`/tasks/${taskId}`);
			return res.data.data;
		},
	});
}

export function useTaskComments(taskId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["task-comments", taskId],
		enabled: Boolean(user && taskId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<ITaskComment[]>>(
				`/tasks/${taskId}/comments`,
			);
			return res.data.data;
		},
	});
}

export function useAddTaskComment(taskId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (body: string) => {
			const res = await api.post<IApiResponse<ITaskComment>>(
				`/tasks/${taskId}/comments`,
				{ body },
			);
			return res.data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["task-comments", taskId] });
			queryClient.invalidateQueries({ queryKey: ["task-detail", taskId] });
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useDeleteTaskComment(taskId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (commentId: string) => {
			await api.delete(`/comments/${commentId}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["task-comments", taskId] });
			queryClient.invalidateQueries({ queryKey: ["task-detail", taskId] });
			toast.success("Comment removed");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useTaskAttachments(taskId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["task-attachments", taskId],
		enabled: Boolean(user && taskId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<ITaskAttachment[]>>(
				`/tasks/${taskId}/attachments`,
			);
			return res.data.data;
		},
	});
}

export function useUploadTaskAttachment(taskId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (file: File) => {
			const formData = new FormData();
			formData.append("file", file);
			const res = await api.post<IApiResponse<ITaskAttachment>>(
				`/tasks/${taskId}/attachments`,
				formData,
				{
					headers: { "Content-Type": "multipart/form-data" },
				},
			);
			return res.data.data;
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["task-attachments", taskId] });
			queryClient.invalidateQueries({ queryKey: ["task-detail", taskId] });
			toast.success("File uploaded to Cloudinary");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useDeleteTaskAttachment(taskId: string) {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (attachmentId: string) => {
			await api.delete(`/attachments/${attachmentId}`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["task-attachments", taskId] });
			queryClient.invalidateQueries({ queryKey: ["task-detail", taskId] });
			toast.success("Attachment deleted");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useProjectAnalytics(projectId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["project-analytics", projectId],
		enabled: Boolean(user && projectId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IProjectAnalytics>>(
				`/projects/${projectId}/analytics`,
			);
			return res.data.data;
		},
	});
}

export async function downloadProjectTasksCsv(
	projectId: string,
	projectKey: string,
	filters?: {
		searchTerm?: string;
		priority?: TaskPriority | "";
		assigneeId?: string;
		overdue?: boolean;
	},
) {
	const params: Record<string, string> = {};
	if (filters?.searchTerm?.trim()) {
		params.searchTerm = filters.searchTerm.trim();
	}
	if (filters?.priority) params.priority = filters.priority;
	if (filters?.assigneeId) params.assigneeId = filters.assigneeId;
	if (filters?.overdue) params.overdue = "true";

	const res = await api.get(`/projects/${projectId}/tasks/export`, {
		params,
		responseType: "blob",
	});
	const blob = new Blob([res.data], { type: "text/csv;charset=utf-8;" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `${projectKey.toLowerCase()}-tasks-export.csv`;
	document.body.appendChild(link);
	link.click();
	link.remove();
	URL.revokeObjectURL(url);
}
