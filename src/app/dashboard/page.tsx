"use client";

import {
	ArrowRight,
	BarChart3,
	Building2,
	FolderKanban,
	Layers,
	Plus,
	Settings,
	Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
	CreateOrgModal,
	CreateWorkspaceModal,
} from "@/components/dashboard/CreateModals";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import {
	useOrganizations,
	useWorkspaces,
} from "@/features/tenant/useTenantQueries";
import { useAuthStore } from "@/store/useAuthStore";
import { useTenantStore } from "@/store/useTenantStore";

export default function DashboardOverviewPage() {
	const user = useAuthStore((s) => s.user);
	const activeOrgId = useTenantStore((s) => s.activeOrgId);
	const activeWorkspaceId = useTenantStore((s) => s.activeWorkspaceId);

	const { data: orgs = [], isLoading: orgsLoading } = useOrganizations();
	const { data: workspaces = [] } = useWorkspaces(activeOrgId);

	const [createOrgOpen, setCreateOrgOpen] = useState(false);
	const [createWsOpen, setCreateWsOpen] = useState(false);

	const activeOrg = orgs.find((o) => o.id === activeOrgId) ?? null;
	const activeWs = workspaces.find((w) => w.id === activeWorkspaceId) ?? null;
	const canCreateWorkspace =
		activeOrg?.myRole === "ORG_OWNER" || activeOrg?.myRole === "ORG_ADMIN";

	return (
		<DashboardShell>
			<div className="w-full space-y-4">
				{/* Colorful Welcome Header */}
				<div className="flex flex-col justify-between gap-4 rounded-xl bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 p-5 text-white shadow-sm sm:flex-row sm:items-center">
					<div>
						<h1 className="text-xl font-semibold sm:text-2xl">
							Welcome back, {user?.name}
						</h1>
						<p className="mt-1 text-sm text-indigo-100">
							{activeOrg && activeWs
								? `Currently viewing ${activeWs.name} inside ${activeOrg.name}`
								: "Select or create an organization and workspace to start shipping."}
						</p>
					</div>
					{activeWs && (
						<Link
							href={`/dashboard/workspaces/${activeWs.id}/projects`}
							className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-white px-4 text-sm font-semibold text-indigo-700 shadow-xs hover:bg-indigo-50"
						>
							Open Project Boards
							<ArrowRight className="ml-2 h-4 w-4" />
						</Link>
					)}
				</div>

				{/* Onboarding if no org */}
				{!orgsLoading && orgs.length === 0 ? (
					<div className="rounded-xl border-2 border-dashed border-indigo-200 bg-white p-8 text-center">
						<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
							<Building2 className="h-6 w-6" />
						</div>
						<h2 className="mt-4 text-lg font-semibold text-slate-900">
							Create your first organization
						</h2>
						<p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
							Register a company tenant to invite teammates and create isolated
							workspaces.
						</p>
						<Button
							onClick={() => setCreateOrgOpen(true)}
							className="mt-5 h-10 bg-indigo-600 px-5 text-sm text-white hover:bg-indigo-700"
						>
							<Plus className="mr-2 h-4 w-4" />
							Create organization
						</Button>
					</div>
				) : (
					<>
						{/* Colorful Stat Strip */}
						<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
							<div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
								<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
									<Building2 className="h-5 w-5" />
								</div>
								<div className="min-w-0">
									<p className="text-xs font-medium text-slate-500">
										Active Organization
									</p>
									<p className="truncate text-base font-semibold text-slate-900">
										{activeOrg?.name ?? "—"}
									</p>
									<span className="inline-block rounded bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700">
										{activeOrg?.myRole ?? "—"}
									</span>
								</div>
							</div>

							<div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
								<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
									<Layers className="h-5 w-5" />
								</div>
								<div className="min-w-0">
									<p className="text-xs font-medium text-slate-500">
										Active Workspace
									</p>
									<p className="truncate text-base font-semibold text-slate-900">
										{activeWs?.name ?? "None selected"}
									</p>
									<span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
										{activeWs?.myRole ?? "—"}
									</span>
								</div>
							</div>

							<div className="flex items-center gap-3.5 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
								<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
									<Users className="h-5 w-5" />
								</div>
								<div>
									<p className="text-xs font-medium text-slate-500">
										Isolated Workspaces
									</p>
									<p className="text-xl font-bold text-slate-900">
										{workspaces.length}
									</p>
									<p className="text-xs text-slate-500">
										Accessible to you in {activeOrg?.name}
									</p>
								</div>
							</div>
						</div>

						{activeOrg && !activeWs && (
							<div className="rounded-xl border-2 border-dashed border-blue-200 bg-white p-6 text-center">
								<h3 className="text-base font-semibold text-slate-900">
									No workspace in {activeOrg.name} yet
								</h3>
								<p className="mt-1 text-sm text-slate-600">
									{canCreateWorkspace
										? "Create an isolated workspace to start adding project boards and tasks."
										: "Ask your organization admin to add you to a workspace."}
								</p>
								{canCreateWorkspace && (
									<Button
										onClick={() => setCreateWsOpen(true)}
										className="mt-4 bg-indigo-600 text-sm text-white hover:bg-indigo-700"
									>
										<Plus className="mr-2 h-4 w-4" />
										Create workspace
									</Button>
								)}
							</div>
						)}

						{/* Quick Navigation Cards */}
						{activeWs && activeOrg && (
							<div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
								<Link
									href={`/dashboard/workspaces/${activeWs.id}/projects`}
									className="group rounded-xl border border-slate-200 border-t-4 border-t-blue-500 bg-white p-4 transition-all hover:shadow-md"
								>
									<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
										<FolderKanban className="h-5 w-5" />
									</div>
									<h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-blue-600">
										Project Boards
									</h3>
									<p className="mt-1 text-sm text-slate-500">
										Manage Kanban boards &amp; tasks
									</p>
								</Link>

								<Link
									href={`/dashboard/workspaces/${activeWs.id}/analytics`}
									className="group rounded-xl border border-slate-200 border-t-4 border-t-emerald-500 bg-white p-4 transition-all hover:shadow-md"
								>
									<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
										<BarChart3 className="h-5 w-5" />
									</div>
									<h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-emerald-600">
										Team Analytics
									</h3>
									<p className="mt-1 text-sm text-slate-500">
										Workload &amp; completion metrics
									</p>
								</Link>

								<Link
									href={`/dashboard/workspaces/${activeWs.id}/settings`}
									className="group rounded-xl border border-slate-200 border-t-4 border-t-amber-500 bg-white p-4 transition-all hover:shadow-md"
								>
									<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
										<Settings className="h-5 w-5" />
									</div>
									<h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-amber-600">
										Workspace Settings
									</h3>
									<p className="mt-1 text-sm text-slate-500">
										Add members &amp; manage roles
									</p>
								</Link>

								<Link
									href={`/dashboard/orgs/${activeOrg.id}/settings`}
									className="group rounded-xl border border-slate-200 border-t-4 border-t-violet-500 bg-white p-4 transition-all hover:shadow-md"
								>
									<div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
										<Users className="h-5 w-5" />
									</div>
									<h3 className="mt-3 text-base font-semibold text-slate-900 group-hover:text-violet-600">
										Org &amp; Invites
									</h3>
									<p className="mt-1 text-sm text-slate-500">
										Invite teammates &amp; org roles
									</p>
								</Link>
							</div>
						)}
					</>
				)}
			</div>

			<CreateOrgModal open={createOrgOpen} onOpenChange={setCreateOrgOpen} />
			<CreateWorkspaceModal
				orgId={activeOrgId}
				open={createWsOpen}
				onOpenChange={setCreateWsOpen}
			/>
		</DashboardShell>
	);
}