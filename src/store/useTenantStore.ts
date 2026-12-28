import { create } from "zustand";

interface ITenantState {
	activeOrgId: string | null;
	activeWorkspaceId: string | null;
	setActiveOrgId: (orgId: string | null) => void;
	setActiveWorkspaceId: (workspaceId: string | null) => void;
	resetTenant: () => void;
}

export const useTenantStore = create<ITenantState>((set) => ({
	activeOrgId: null,
	activeWorkspaceId: null,
	setActiveOrgId: (activeOrgId) =>
		set({ activeOrgId, activeWorkspaceId: null }),
	setActiveWorkspaceId: (activeWorkspaceId) => set({ activeWorkspaceId }),
	resetTenant: () => set({ activeOrgId: null, activeWorkspaceId: null }),
}));