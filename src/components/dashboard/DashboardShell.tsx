"use client";

import {
	BarChart3,
	Bell,
	Building2,
	Check,
	ChevronsUpDown,
	FolderKanban,
	LayoutDashboard,
	Loader2,
	LogOut,
	Menu,
	Plus,
	Settings,
	Users,
	X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";
import {
	CreateOrgModal,
	CreateWorkspaceModal,
} from "@/components/dashboard/CreateModals";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/useLogout";
import {
	useMarkAllNotificationsRead,
	useMarkNotificationRead,
	useNotifications,
	useOrganizations,
	useWorkspaces,
} from "@/features/tenant/useTenantQueries";
import { useAuthStore } from "@/store/useAuthStore";
import { useTenantStore } from "@/store/useTenantStore";

export function DashboardShell({ children }: { children: ReactNode }) {
	const router = useRouter();
	const pathname = usePathname();
	const user = useAuthStore((s) => s.user);
	const isAuthLoading = useAuthStore((s) => s.isLoading);
	const logout = useLogout();

	const activeOrgId = useTenantStore((s) => s.activeOrgId);
	const activeWorkspaceId = useTenantStore((s) => s.activeWorkspaceId);
	const setActiveOrgId = useTenantStore((s) => s.setActiveOrgId);
	const setActiveWorkspaceId = useTenantStore((s) => s.setActiveWorkspaceId);

	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [orgMenuOpen, setOrgMenuOpen] = useState(false);
	const [notifOpen, setNotifOpen] = useState(false);
	const [createOrgOpen, setCreateOrgOpen] = useState(false);
	const [createWsOpen, setCreateWsOpen] = useState(false);

	const { data: orgs = [], isLoading: orgsLoading } = useOrganizations();
	const { data: workspaces = [], isLoading: wsLoading } =
		useWorkspaces(activeOrgId);
	const { data: notifData } = useNotifications();
	const markRead = useMarkNotificationRead();
	const markAllRead = useMarkAllNotificationsRead();

	// লগইন না থাকলে /login-এ পাঠানো
	useEffect(() => {
		if (!isAuthLoading && !user) {
			router.replace("/login");
		}
	}, [isAuthLoading, user, router]);

	// প্রথম Org অটো সিলেক্ট করা
	useEffect(() => {
		if (orgs.length > 0 && (!activeOrgId || !orgs.some((o) => o.id === activeOrgId))) {
			setActiveOrgId(orgs[0].id);
		}
	}, [orgs, activeOrgId, setActiveOrgId]);

	// প্রথম Workspace অটো সিলেক্ট করা
	useEffect(() => {
		if (
			workspaces.length > 0 &&
			(!activeWorkspaceId || !workspaces.some((w) => w.id === activeWorkspaceId))
		) {
			setActiveWorkspaceId(workspaces[0].id);
		}
	}, [workspaces, activeWorkspaceId, setActiveWorkspaceId]);

	if (isAuthLoading || !user) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-zinc-50">
				<Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
			</div>
		);
	}

	const activeOrg = orgs.find((o) => o.id === activeOrgId) ?? null;
	const activeWs = workspaces.find((w) => w.id === activeWorkspaceId) ?? null;
	const canCreateWorkspace =
		activeOrg?.myRole === "ORG_OWNER" || activeOrg?.myRole === "ORG_ADMIN";
	const unreadCount = notifData?.unreadCount ?? 0;

	const sidebarContent = (
		<div className="flex h-full flex-col bg-zinc-50">
			{/* Brand Header */}
			<div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4">
				<Link href="/dashboard" className="flex items-center gap-2">
					<span className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-950 text-xs font-bold text-white">
						S
					</span>
					<span className="text-sm font-semibold text-zinc-950">
						SprintDesk
					</span>
				</Link>
				<button
					type="button"
					onClick={() => setMobileMenuOpen(false)}
					className="rounded p-1 text-zinc-500 hover:bg-zinc-200 lg:hidden"
					aria-label="Close sidebar"
				>
					<X className="h-4 w-4" />
				</button>
			</div>

			{/* Organization Switcher */}
			<div className="relative border-b border-zinc-200 p-3">
				<button
					type="button"
					onClick={() => setOrgMenuOpen((p) => !p)}
					className="flex w-full items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-sm hover:border-zinc-300"
				>
					<div className="flex min-w-0 items-center gap-2.5">
						<Building2 className="h-4 w-4 shrink-0 text-zinc-500" />
						<div className="min-w-0">
							<p className="truncate font-medium text-zinc-900">
								{orgsLoading
									? "Loading..."
									: activeOrg
										? activeOrg.name
										: "No organization"}
							</p>
							{activeOrg?.myRole && (
								<p className="text-[11px] text-zinc-500">{activeOrg.myRole}</p>
							)}
						</div>
					</div>
					<ChevronsUpDown className="h-4 w-4 shrink-0 text-zinc-400" />
				</button>

				{orgMenuOpen && (
					<div className="absolute left-3 right-3 top-16 z-30 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg">
						<div className="max-h-48 overflow-y-auto">
							{orgs.map((org) => (
								<button
									key={org.id}
									type="button"
									onClick={() => {
										setActiveOrgId(org.id);
										setOrgMenuOpen(false);
									}}
									className="flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-sm hover:bg-zinc-100"
								>
									<span className="truncate font-medium text-zinc-800">
										{org.name}
									</span>
									{org.id === activeOrgId && (
										<Check className="h-4 w-4 text-zinc-950" />
									)}
								</button>
							))}
						</div>
						<div className="mt-1 border-t border-zinc-100 pt-1">
							<button
								type="button"
								onClick={() => {
									setOrgMenuOpen(false);
									setCreateOrgOpen(true);
								}}
								className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
							>
								<Plus className="h-4 w-4" />
								New organization
							</button>
						</div>
					</div>
				)}
			</div>

			{/* Main Navigation & Workspaces */}
			<div className="flex-1 overflow-y-auto p-3 space-y-6">
				<div className="space-y-1">
					<Link
						href="/dashboard"
						onClick={() => setMobileMenuOpen(false)}
						className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
							pathname === "/dashboard"
								? "bg-zinc-200/80 text-zinc-950"
								: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
						}`}
					>
						<LayoutDashboard className="h-4 w-4" />
						Overview
					</Link>
					{activeOrg && (
						<Link
							href={`/dashboard/orgs/${activeOrg.id}/settings`}
							onClick={() => setMobileMenuOpen(false)}
							className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
								pathname.includes(`/orgs/${activeOrg.id}/settings`)
									? "bg-zinc-200/80 text-zinc-950"
									: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
							}`}
						>
							<Users className="h-4 w-4" />
							Org Members &amp; Invites
						</Link>
					)}
				</div>

				{/* Isolated Workspaces List */}
				{activeOrg && (
					<div>
						<div className="mb-2 flex items-center justify-between px-2">
							<span className="text-xs font-semibold text-zinc-500">
								Workspaces
							</span>
							{canCreateWorkspace && (
								<button
									type="button"
									onClick={() => setCreateWsOpen(true)}
									className="rounded p-1 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-950"
									title="Create workspace"
								>
									<Plus className="h-3.5 w-3.5" />
								</button>
							)}
						</div>

						{wsLoading ? (
							<p className="px-3 text-sm text-zinc-400">Loading...</p>
						) : workspaces.length === 0 ? (
							<p className="px-3 text-xs text-zinc-500">
								No workspaces yet.
							</p>
						) : (
							<div className="space-y-1">
								{workspaces.map((ws) => {
									const isSelected = ws.id === activeWorkspaceId;
									return (
										<button
											key={ws.id}
											type="button"
											onClick={() => {
												setActiveWorkspaceId(ws.id);
												router.push("/dashboard");
												setMobileMenuOpen(false);
											}}
											className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm ${
												isSelected
													? "bg-white font-semibold text-zinc-950 shadow-xs ring-1 ring-zinc-200"
													: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
											}`}
										>
											<span className="truncate">{ws.name}</span>
											<span className="ml-2 shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
												{ws.myRole}
											</span>
										</button>
									);
								})}
							</div>
						)}
					</div>
				)}

				{/* Active Workspace Navigation */}
				{activeWs && (
					<div>
						<p className="mb-2 px-2 text-xs font-semibold text-zinc-500">
							{activeWs.name}
						</p>
						<div className="space-y-1">
							<Link
								href={`/dashboard/workspaces/${activeWs.id}/projects`}
								onClick={() => setMobileMenuOpen(false)}
								className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
									pathname.includes("/projects")
										? "bg-zinc-200/80 text-zinc-950"
										: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
								}`}
							>
								<FolderKanban className="h-4 w-4" />
								Project Boards
							</Link>
							<Link
								href={`/dashboard/workspaces/${activeWs.id}/analytics`}
								onClick={() => setMobileMenuOpen(false)}
								className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
									pathname.includes("/analytics")
										? "bg-zinc-200/80 text-zinc-950"
										: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
								}`}
							>
								<BarChart3 className="h-4 w-4" />
								Team Analytics
							</Link>
							<Link
								href={`/dashboard/workspaces/${activeWs.id}/settings`}
								onClick={() => setMobileMenuOpen(false)}
								className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium ${
									pathname.includes(`/workspaces/${activeWs.id}/settings`)
										? "bg-zinc-200/80 text-zinc-950"
										: "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
								}`}
							>
								<Settings className="h-4 w-4" />
								Workspace Settings
							</Link>
						</div>
					</div>
				)}
			</div>

			{/* User Footer */}
			<div className="border-t border-zinc-200 p-3">
				<div className="flex items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 ring-1 ring-zinc-200">
					<div className="min-w-0">
						<p className="truncate text-sm font-medium text-zinc-900">
							{user.name}
						</p>
						<p className="truncate text-xs text-zinc-500">{user.email}</p>
					</div>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						onClick={logout}
						title="Sign out"
						className="h-8 w-8 shrink-0 text-zinc-500 hover:text-rose-600"
					>
						<LogOut className="h-4 w-4" />
					</Button>
				</div>
			</div>
		</div>
	);

	return (
		<div className="flex min-h-screen bg-white text-zinc-950">
			{/* Desktop Fixed Sidebar */}
			<aside className="hidden w-64 shrink-0 border-r border-zinc-200 lg:block">
				<div className="sticky top-0 h-screen">{sidebarContent}</div>
			</aside>

			{/* Mobile Drawer Sidebar */}
			{mobileMenuOpen && (
				<div className="fixed inset-0 z-50 flex lg:hidden">
					<div
						className="fixed inset-0 bg-black/40"
						onClick={() => setMobileMenuOpen(false)}
					/>
					<aside className="relative z-10 w-72 max-w-[85vw] border-r border-zinc-200 bg-zinc-50">
						{sidebarContent}
					</aside>
				</div>
			)}

			{/* Main Content Area */}
			<div className="flex min-w-0 flex-1 flex-col">
				{/* Topbar */}
				<header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/95 px-4 backdrop-blur-md sm:px-6">
					<div className="flex items-center gap-3">
						<button
							type="button"
							onClick={() => setMobileMenuOpen(true)}
							className="rounded-md p-2 text-zinc-600 hover:bg-zinc-100 lg:hidden"
							aria-label="Open menu"
						>
							<Menu className="h-5 w-5" />
						</button>
						<div className="flex items-center gap-2 text-sm text-zinc-500">
							<span className="font-medium text-zinc-900">
								{activeOrg?.name || "Dashboard"}
							</span>
							{activeWs && (
								<>
									<span>/</span>
									<span className="font-medium text-zinc-700">
										{activeWs.name}
									</span>
								</>
							)}
						</div>
					</div>

					{/* Notification Bell */}
					<div className="relative">
						<button
							type="button"
							onClick={() => setNotifOpen((p) => !p)}
							className="relative rounded-md p-2 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950"
							aria-label="Notifications"
						>
							<Bell className="h-5 w-5" />
							{unreadCount > 0 && (
								<span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
									{unreadCount > 9 ? "9+" : unreadCount}
								</span>
							)}
						</button>

						{notifOpen && (
							<div className="absolute right-0 top-12 z-40 w-80 max-w-[90vw] rounded-xl border border-zinc-200 bg-white shadow-xl">
								<div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
									<span className="text-sm font-semibold text-zinc-950">
										Notifications
									</span>
									{unreadCount > 0 && (
										<button
											type="button"
											onClick={() => markAllRead.mutate()}
											className="text-xs font-medium text-blue-600 hover:underline"
										>
											Mark all read
										</button>
									)}
								</div>
								<div className="max-h-80 divide-y divide-zinc-100 overflow-y-auto">
									{!notifData || notifData.notifications.length === 0 ? (
										<p className="px-4 py-6 text-center text-sm text-zinc-500">
											No notifications yet.
										</p>
									) : (
										notifData.notifications.map((n) => (
											<button
												key={n.id}
												type="button"
												onClick={() => {
													if (!n.isRead) markRead.mutate(n.id);
													setNotifOpen(false);
												}}
												className={`w-full px-4 py-3 text-left transition-colors hover:bg-zinc-50 ${
													!n.isRead ? "bg-blue-50/40" : ""
												}`}
											>
												<div className="flex items-start justify-between gap-2">
													<p className="text-sm font-medium text-zinc-900">
														{n.title}
													</p>
													{!n.isRead && (
														<span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
													)}
												</div>
												<p className="mt-0.5 text-xs text-zinc-600">
													{n.message}
												</p>
											</button>
										))
									)}
								</div>
							</div>
						)}
					</div>
				</header>

				<main className="flex-1 p-4 sm:p-6">{children}</main>
			</div>

			<CreateOrgModal open={createOrgOpen} onOpenChange={setCreateOrgOpen} />
			<CreateWorkspaceModal
				orgId={activeOrgId}
				open={createWsOpen}
				onOpenChange={setCreateWsOpen}
			/>
		</div>
	);
}