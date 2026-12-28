"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useTenantStore } from "@/store/useTenantStore";
import type {
	IApiResponse,
	INotification,
	IOrganization,
	IProject,
	IWorkspace,
	IWorkspaceAnalytics,
} from "@/types";

export function useOrganizations() {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["orgs"],
		enabled: Boolean(user),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IOrganization[]>>("/orgs");
			return res.data.data;
		},
	});
}

export function useWorkspaces(orgId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["workspaces", orgId],
		enabled: Boolean(user && orgId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IWorkspace[]>>(
				`/orgs/${orgId}/workspaces`,
			);
			return res.data.data;
		},
	});
}

export function useWorkspaceProjects(workspaceId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["projects", workspaceId],
		enabled: Boolean(user && workspaceId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IProject[]>>(
				`/workspaces/${workspaceId}/projects`,
			);
			return res.data.data;
		},
	});
}

export function useWorkspaceAnalytics(workspaceId: string | null) {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["workspace-analytics", workspaceId],
		enabled: Boolean(user && workspaceId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IWorkspaceAnalytics>>(
				`/workspaces/${workspaceId}/analytics`,
			);
			return res.data.data;
		},
	});
}

export function useCreateOrganization() {
	const queryClient = useQueryClient();
	const setActiveOrgId = useTenantStore((s) => s.setActiveOrgId);

	return useMutation({
		mutationFn: async (payload: { name: string }) => {
			const res = await api.post<IApiResponse<IOrganization>>("/orgs", payload);
			return res.data.data;
		},
		onSuccess: (newOrg) => {
			queryClient.invalidateQueries({ queryKey: ["orgs"] });
			setActiveOrgId(newOrg.id);
			toast.success(`Organization "${newOrg.name}" created`);
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useCreateWorkspace(orgId: string | null) {
	const queryClient = useQueryClient();
	const setActiveWorkspaceId = useTenantStore((s) => s.setActiveWorkspaceId);

	return useMutation({
		mutationFn: async (payload: { name: string; description?: string }) => {
			if (!orgId) throw new Error("Select an organization first.");
			const res = await api.post<IApiResponse<IWorkspace>>(
				`/orgs/${orgId}/workspaces`,
				payload,
			);
			return res.data.data;
		},
		onSuccess: (newWs) => {
			queryClient.invalidateQueries({ queryKey: ["workspaces", orgId] });
			setActiveWorkspaceId(newWs.id);
			toast.success(`Workspace "${newWs.name}" created`);
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});
}

export function useNotifications() {
	const user = useAuthStore((s) => s.user);
	return useQuery({
		queryKey: ["notifications"],
		enabled: Boolean(user),
		refetchInterval: 30000,
		queryFn: async () => {
			const res = await api.get<
				IApiResponse<{ notifications: INotification[]; unreadCount: number }>
			>("/notifications");
			return res.data.data;
		},
	});
}

export function useMarkNotificationRead() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async (notificationId: string) => {
			await api.patch(`/notifications/${notificationId}/read`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
		},
	});
}

export function useMarkAllNotificationsRead() {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: async () => {
			await api.patch("/notifications/read-all");
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["notifications"] });
			toast.success("All notifications marked as read");
		},
	});
}
