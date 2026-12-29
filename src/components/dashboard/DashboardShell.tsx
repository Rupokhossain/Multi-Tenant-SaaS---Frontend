"use client";

import {
	BarChart3,
	Bell,
	Building2,
	Check,
	ChevronRight,
	ChevronsUpDown,
	FolderKanban,
	LayoutDashboard,
	Loader2,
	LogOut,
	Menu,
	Moon,
	Plus,
	Search,
	Settings,
	Sparkles,
	Sun,
	UserCircle,
	Users,
	X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import {
	CreateOrgModal,
	CreateWorkspaceModal,
} from "@/components/dashboard/CreateModals";
import { useLogout } from "@/features/auth/useLogout";
import {
	useMarkAllNotificationsRead,
	useMarkNotificationRead,
	useNotifications,
	useOrganizations,
	useWorkspaceProjects,
	useWorkspaces,
} from "@/features/tenant/useTenantQueries";
import { useAuthStore } from "@/store/useAuthStore";
import { useTenantStore } from "@/store/useTenantStore";
import { useThemeStore } from "@/store/useThemeStore";

const wsPillColors = [
	"bg-amber-400 text-amber-950",
	"bg-emerald-400 text-emerald-950",
	"bg-sky-400 text-sky-950",
	"bg-violet-300 text-violet-950",
];

export function DashboardShell({ children }: { children: ReactNode }) {
	const router = useRouter();
	const pathname = usePathname();
	const user = useAuthStore((s) => s.user);
	const isAuthLoading = useAuthStore((s) => s.isLoading);
	const logout = useLogout();

	const theme = useThemeStore((s) => s.theme);
	const toggleTheme = useThemeStore((s) => s.toggleTheme);

	const activeOrgId = useTenantStore((s) => s.activeOrgId);
	const activeWorkspaceId = useTenantStore((s) => s.activeWorkspaceId);
	const setActiveOrgId = useTenantStore((s) => s.setActiveOrgId);
	const setActiveWorkspaceId = useTenantStore((s) => s.setActiveWorkspaceId);

	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [orgMenuOpen, setOrgMenuOpen] = useState(false);
	const [notifOpen, setNotifOpen] = useState(false);
	const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
	const [searchFocused, setSearchFocused] = useState(false);
	const [createOrgOpen, setCreateOrgOpen] = useState(false);
	const [createWsOpen, setCreateWsOpen] = useState(false);
	const [searchText, setSearchText] = useState("");

	const { data: orgs = [], isLoading: orgsLoading } = useOrganizations();
	const { data: workspaces = [], isLoading: wsLoading } =
		useWorkspaces(activeOrgId);
	const { data: workspaceProjects = [] } =
		useWorkspaceProjects(activeWorkspaceId);
	const { data: notifData } = useNotifications();
	const markRead = useMarkNotificationRead();
	const markAllRead = useMarkAllNotificationsRead();

	const trimmedSearch = searchText.trim().toLowerCase();
	const matchedWorkspaces = useMemo(() => {
		if (!trimmedSearch) return [];
		return workspaces.filter(
			(w) =>
				w.name.toLowerCase().includes(trimmedSearch) ||
				w.slug.toLowerCase().includes(trimmedSearch),
		);
	}, [workspaces, trimmedSearch]);

	const matchedProjects = useMemo(() => {
		if (!trimmedSearch) return [];
		return workspaceProjects.filter(
			(p) =>
				p.name.toLowerCase().includes(trimmedSearch) ||
				p.key.toLowerCase().includes(trimmedSearch),
		);
	}, [workspaceProjects, trimmedSearch]);

	useEffect(() => {
		if (!isAuthLoading && !user) {
			router.replace("/login");
		}
	}, [isAuthLoading, user, router]);

	useEffect(() => {
		if (
			orgs.length > 0 &&
			(!activeOrgId || !orgs.some((o) => o.id === activeOrgId))
		) {
			setActiveOrgId(orgs[0].id);
		}
	}, [orgs, activeOrgId, setActiveOrgId]);

	useEffect(() => {
		if (
			workspaces.length > 0 &&
			(!activeWorkspaceId ||
				!workspaces.some((w) => w.id === activeWorkspaceId))
		) {
			setActiveWorkspaceId(workspaces[0].id);
		}
	}, [workspaces, activeWorkspaceId, setActiveWorkspaceId]);

	if (isAuthLoading || !user) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-background">
				<Loader2 className="h-7 w-7 animate-spin text-primary" />
			</div>
		);
	}

	const activeOrg = orgs.find((o) => o.id === activeOrgId) ?? null;
	const activeWs = workspaces.find((w) => w.id === activeWorkspaceId) ?? null;
	const canCreateWorkspace =
		activeOrg?.myRole === "ORG_OWNER" || activeOrg?.myRole === "ORG_ADMIN";
	const unreadCount = notifData?.unreadCount ?? 0;

	const navLinkClass = (isActive: boolean) =>
		`flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
			isActive
				? "bg-[#eef0f7] text-[#5c3c3f] shadow-sm dark:bg-[#0b0e17] dark:text-white"
				: "text-white/80 hover:bg-white/10 hover:text-white"
		}`;

	const sidebarContent = (
		<div className="relative flex h-full flex-col overflow-hidden rounded-2xl bg-gradient-to-b from-[#7f575b] via-[#704b4f] to-[#5d3d40] text-white shadow-xl shadow-[#5d3d40]/20">
			{/* Subtle organic decorative curves */}
			<div className="pointer-events-none absolute -right-16 top-28 h-56 w-56 rounded-full bg-white/5 blur-2xl" />
			<div className="pointer-events-none absolute -left-20 bottom-16 h-64 w-64 rounded-full bg-amber-200/5 blur-2xl" />

			{/* Brand */}
			<div className="relative z-10 flex h-16 items-center justify-between px-4">
				<Link href="/dashboard" className="flex items-center gap-2.5">
					<span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-300/95 text-[#4a2f32] shadow-sm">
						<Sparkles className="h-4 w-4" />
					</span>
					<span className="font-heading text-xl font-bold tracking-tight text-white">
						SprintDesk
					</span>
				</Link>
				<button
					type="button"
					onClick={() => setMobileMenuOpen(false)}
					className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 lg:hidden"
					aria-label="Close sidebar"
				>
					<X className="h-4 w-4" />
				</button>
			</div>

			{/* Organization Switcher */}
			<div className="relative z-20 px-3 pb-3">
				<button
					type="button"
					onClick={() => setOrgMenuOpen((p) => !p)}
					className="flex w-full items-center justify-between rounded-xl border border-white/15 bg-black/15 px-3 py-2.5 text-left text-sm transition hover:bg-black/25"
				>
					<div className="flex min-w-0 items-center gap-2.5">
						<div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-amber-200">
							<Building2 className="h-4 w-4" />
						</div>
						<div className="min-w-0">
							<p className="truncate font-medium text-white">
								{orgsLoading
									? "Loading..."
									: activeOrg
										? activeOrg.name
										: "Select Org"}
							</p>
							{activeOrg?.myRole && (
								<p className="text-[11px] text-white/70">{activeOrg.myRole}</p>
							)}
						</div>
					</div>
					<ChevronsUpDown className="h-4 w-4 shrink-0 text-white/60" />
				</button>

				{orgMenuOpen && (
					<div className="absolute left-3 right-3 top-14 z-30 rounded-xl border border-white/15 bg-[#4d3235] p-1.5 shadow-2xl">
						<div className="max-h-48 overflow-y-auto">
							{orgs.map((org) => (
								<button
									key={org.id}
									type="button"
									onClick={() => {
										setActiveOrgId(org.id);
										setOrgMenuOpen(false);
									}}
									className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm text-white/90 hover:bg-white/10"
								>
									<span className="truncate font-medium">{org.name}</span>
									{org.id === activeOrgId && (
										<Check className="h-4 w-4 text-amber-300" />
									)}
								</button>
							))}
						</div>
						<div className="mt-1 border-t border-white/10 pt-1">
							<button
								type="button"
								onClick={() => {
									setOrgMenuOpen(false);
									setCreateOrgOpen(true);
								}}
								className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium text-amber-200 hover:bg-white/10"
							>
								<Plus className="h-4 w-4" />
								New organization
							</button>
						</div>
					</div>
				)}
			</div>

			{/* Nav Sections */}
			<div className="relative z-10 flex-1 space-y-5 overflow-y-auto px-3 py-2">
				<div className="space-y-1">
					<p className="px-3 pb-1 text-xs font-medium text-white/60">
						Dashboards
					</p>
					<Link
						href="/dashboard"
						onClick={() => setMobileMenuOpen(false)}
						className={navLinkClass(pathname === "/dashboard")}
					>
						<LayoutDashboard className="h-4 w-4" />
						Overview
					</Link>
					{activeOrg && (
						<Link
							href={`/dashboard/orgs/${activeOrg.id}/settings`}
							onClick={() => setMobileMenuOpen(false)}
							className={navLinkClass(
								pathname.includes(`/orgs/${activeOrg.id}/settings`),
							)}
						>
							<Users className="h-4 w-4" />
							Org &amp; Invites
						</Link>
					)}
					<Link
						href="/dashboard/profile"
						onClick={() => setMobileMenuOpen(false)}
						className={navLinkClass(pathname === "/dashboard/profile")}
					>
						<UserCircle className="h-4 w-4" />
						My Profile
					</Link>
				</div>

				{/* Workspaces */}
				{activeOrg && (
					<div className="space-y-1.5">
						<div className="flex items-center justify-between px-3">
							<span className="text-xs font-medium text-white/60">
								Workspaces
							</span>
							{canCreateWorkspace && (
								<button
									type="button"
									onClick={() => setCreateWsOpen(true)}
									className="rounded-md p-1 text-white/70 hover:bg-white/15 hover:text-white"
									title="Create workspace"
								>
									<Plus className="h-3.5 w-3.5" />
								</button>
							)}
						</div>

						{wsLoading ? (
							<p className="px-3 text-sm text-white/60">Loading...</p>
						) : workspaces.length === 0 ? (
							<p className="px-3 text-xs text-white/60">No workspaces yet.</p>
						) : (
							<div className="space-y-1">
								{workspaces.map((ws, idx) => {
									const isSelected = ws.id === activeWorkspaceId;
									const dotColor = wsPillColors[idx % wsPillColors.length];
									return (
										<button
											key={ws.id}
											type="button"
											onClick={() => {
												setActiveWorkspaceId(ws.id);
												router.push("/dashboard");
												setMobileMenuOpen(false);
											}}
											className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition-all ${
												isSelected
													? "bg-black/25 font-semibold text-white ring-1 ring-white/25"
													: "text-white/80 hover:bg-white/10 hover:text-white"
											}`}
										>
											<span className="flex min-w-0 items-center gap-2.5">
												<span
													className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${dotColor}`}
												>
													{ws.name.charAt(0).toUpperCase()}
												</span>
												<span className="truncate">{ws.name}</span>
											</span>
											<span className="ml-2 shrink-0 rounded-md bg-white/15 px-1.5 py-0.5 text-[10px] font-medium text-white">
												{ws.myRole}
											</span>
										</button>
									);
								})}
							</div>
						)}
					</div>
				)}

				{/* Workspace Modules */}
				{activeWs && (
					<div className="space-y-1">
						<p className="px-3 pb-1 text-xs font-medium text-white/60">
							{activeWs.name}
						</p>
						<Link
							href={`/dashboard/workspaces/${activeWs.id}/projects`}
							onClick={() => setMobileMenuOpen(false)}
							className={navLinkClass(pathname.includes("/projects"))}
						>
							<FolderKanban className="h-4 w-4" />
							Project Boards
						</Link>
						<Link
							href={`/dashboard/workspaces/${activeWs.id}/analytics`}
							onClick={() => setMobileMenuOpen(false)}
							className={navLinkClass(pathname.includes("/analytics"))}
						>
							<BarChart3 className="h-4 w-4" />
							Analytics &amp; Reports
						</Link>
						<Link
							href={`/dashboard/workspaces/${activeWs.id}/settings`}
							onClick={() => setMobileMenuOpen(false)}
							className={navLinkClass(
								pathname.includes(`/workspaces/${activeWs.id}/settings`),
							)}
						>
							<Settings className="h-4 w-4" />
							Workspace Settings
						</Link>
					</div>
				)}
			</div>

			{/* User Footer */}
			<div className="relative z-10 p-3">
				<div className="flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-black/20 px-3 py-2.5">
					<div className="flex min-w-0 items-center gap-2.5">
						<span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-300 text-xs font-bold text-[#4a2f32]">
							{user.name.charAt(0).toUpperCase()}
						</span>
						<div className="min-w-0">
							<p className="truncate text-sm font-medium text-white">
								{user.name}
							</p>
							<p className="truncate text-xs text-white/70">{user.email}</p>
						</div>
					</div>
					<button
						type="button"
						onClick={logout}
						title="Sign out"
						className="rounded-lg p-1.5 text-white/70 hover:bg-white/15 hover:text-rose-200"
					>
						<LogOut className="h-4 w-4" />
					</button>
				</div>
			</div>
		</div>
	);

	return (
		<div className="flex min-h-screen bg-background text-foreground">
			{/* Floating Desktop Sidebar */}
			<aside className="hidden w-64 shrink-0 p-3 pr-0 lg:block">
				<div className="sticky top-3 h-[calc(100vh-1.5rem)]">
					{sidebarContent}
				</div>
			</aside>

			{/* Mobile Drawer Sidebar */}
			{mobileMenuOpen && (
				<div className="fixed inset-0 z-50 flex p-2 lg:hidden">
					<div
						className="fixed inset-0 bg-black/50 backdrop-blur-xs"
						onClick={() => setMobileMenuOpen(false)}
					/>
					<aside className="relative z-10 h-full w-72 max-w-[85vw]">
						{sidebarContent}
					</aside>
				</div>
			)}

			{/* Main Content Area */}
			<div className="flex min-w-0 flex-1 flex-col">
				{/* Sleek Topbar */}
				<header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 px-4 pt-2 sm:px-6">
					<div className="flex flex-1 items-center gap-3">
						<button
							type="button"
							onClick={() => setMobileMenuOpen(true)}
							className="rounded-xl border border-border bg-card p-2 text-muted-foreground hover:text-foreground lg:hidden"
							aria-label="Open menu"
						>
							<Menu className="h-5 w-5" />
						</button>

						<div className="relative hidden max-w-xs flex-1 sm:block">
							<Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
							<input
								type="text"
								value={searchText}
								onFocus={() => setSearchFocused(true)}
								onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
								onKeyDown={(e) => {
									if (e.key === "Escape") {
										setSearchText("");
										setSearchFocused(false);
									}
								}}
								onChange={(e) => {
									setSearchText(e.target.value);
									setSearchFocused(true);
								}}
								placeholder="Search workspaces, projects..."
								className="h-10 w-full rounded-xl border border-border bg-card pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
							/>

							{searchFocused && trimmedSearch.length > 0 && (
								<div className="absolute left-0 right-0 top-11 z-40 rounded-2xl border border-border bg-card p-2 shadow-2xl">
									{matchedWorkspaces.length === 0 &&
									matchedProjects.length === 0 ? (
										<p className="px-3 py-4 text-center text-xs text-muted-foreground">
											No matching workspaces or boards.
										</p>
									) : (
										<div className="max-h-72 space-y-2 overflow-y-auto">
											{matchedWorkspaces.length > 0 && (
												<div>
													<p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
														Workspaces
													</p>
													{matchedWorkspaces.map((ws) => (
														<button
															key={ws.id}
															type="button"
															onMouseDown={() => {
																setActiveWorkspaceId(ws.id);
																setSearchText("");
																setSearchFocused(false);
																router.push(
																	`/dashboard/workspaces/${ws.id}/projects`,
																);
															}}
															className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium hover:bg-muted"
														>
															<span className="truncate">{ws.name}</span>
															<span className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">
																{ws.myRole}
															</span>
														</button>
													))}
												</div>
											)}

											{matchedProjects.length > 0 && activeWorkspaceId && (
												<div>
													<p className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
														Project Boards
													</p>
													{matchedProjects.map((proj) => (
														<button
															key={proj.id}
															type="button"
															onMouseDown={() => {
																setSearchText("");
																setSearchFocused(false);
																router.push(
																	`/dashboard/workspaces/${activeWorkspaceId}/projects/${proj.id}`,
																);
															}}
															className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-medium hover:bg-muted"
														>
															<span className="truncate">{proj.name}</span>
															<span className="rounded bg-[#7a5357]/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#7a5357] dark:text-[#e3b8bc]">
																{proj.key}
															</span>
														</button>
													))}
												</div>
											)}
										</div>
									)}
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center gap-2.5 sm:gap-3">
						{/* Breadcrumb */}
						<div className="hidden items-center gap-1.5 text-xs text-muted-foreground xl:flex">
							<span>Home</span>
							<ChevronRight className="h-3.5 w-3.5" />
							<span>{activeOrg?.name || "Dashboard"}</span>
							{activeWs && (
								<>
									<ChevronRight className="h-3.5 w-3.5" />
									<span className="font-medium text-foreground">
										{activeWs.name}
									</span>
								</>
							)}
						</div>

						{/* Notification Bell */}
						<div className="relative">
							<button
								type="button"
								onClick={() => setNotifOpen((p) => !p)}
								className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition hover:text-foreground"
								aria-label="Notifications"
							>
								<Bell className="h-4 w-4" />
								{unreadCount > 0 && (
									<span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
										{unreadCount > 9 ? "9+" : unreadCount}
									</span>
								)}
							</button>

							{notifOpen && (
								<div className="absolute right-0 top-11 z-40 w-80 max-w-[90vw] rounded-2xl border border-border bg-card shadow-2xl">
									<div className="flex items-center justify-between border-b border-border px-4 py-3">
										<span className="font-heading text-sm font-semibold">
											Notifications
										</span>
										{unreadCount > 0 && (
											<button
												type="button"
												onClick={() => markAllRead.mutate()}
												className="text-xs font-semibold text-primary hover:underline"
											>
												Mark all read
											</button>
										)}
									</div>
									<div className="max-h-80 divide-y divide-border overflow-y-auto">
										{!notifData || notifData.notifications.length === 0 ? (
											<p className="px-4 py-6 text-center text-sm text-muted-foreground">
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
														if (n.linkUrl?.startsWith("/")) {
															router.push(n.linkUrl);
														}
													}}
													className={`w-full px-4 py-3 text-left transition-colors hover:bg-muted/60 ${
														!n.isRead ? "bg-accent/60" : ""
													}`}
												>
													<div className="flex items-start justify-between gap-2">
														<p className="text-sm font-medium">{n.title}</p>
														{!n.isRead && (
															<span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
														)}
													</div>
													<p className="mt-0.5 text-xs text-muted-foreground">
														{n.message}
													</p>
												</button>
											))
										)}
									</div>
								</div>
							)}
						</div>

						{/* Light / Dark Toggle Switch */}
						<button
							type="button"
							onClick={toggleTheme}
							aria-label="Toggle light and dark theme"
							className="flex h-9 w-16 items-center justify-between rounded-full border border-border bg-card p-1 transition-colors"
						>
							<span
								className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
									theme === "light"
										? "bg-[#7a5357] text-white shadow-xs"
										: "text-muted-foreground"
								}`}
							>
								<Sun className="h-3.5 w-3.5" />
							</span>
							<span
								className={`flex h-7 w-7 items-center justify-center rounded-full transition-all ${
									theme === "dark"
										? "bg-[#916469] text-white shadow-xs"
										: "text-muted-foreground"
								}`}
							>
								<Moon className="h-3.5 w-3.5" />
							</span>
						</button>

						{/* User Avatar Menu */}
						<div className="relative">
							<button
								type="button"
								onClick={() => {
									setAvatarMenuOpen((p) => !p);
									setNotifOpen(false);
								}}
								aria-label="Account menu"
								className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#7a5357] to-[#5d3d40] text-xs font-bold text-white shadow-xs ring-2 ring-transparent transition hover:ring-[#7a5357]/40"
							>
								{user.name.charAt(0).toUpperCase()}
							</button>

							{avatarMenuOpen && (
								<div className="absolute right-0 top-11 z-40 w-60 rounded-2xl border border-border bg-card p-1.5 shadow-2xl">
									<div className="border-b border-border px-3 py-2.5">
										<p className="truncate text-sm font-semibold text-foreground">
											{user.name}
										</p>
										<p className="truncate text-xs text-muted-foreground">
											{user.email}
										</p>
									</div>
									<div className="py-1">
										<Link
											href="/dashboard/profile"
											onClick={() => setAvatarMenuOpen(false)}
											className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
										>
											<UserCircle className="h-4 w-4 text-muted-foreground" />
											My Profile &amp; Memberships
										</Link>
										{activeOrg && (
											<Link
												href={`/dashboard/orgs/${activeOrg.id}/settings`}
												onClick={() => setAvatarMenuOpen(false)}
												className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-foreground hover:bg-muted"
											>
												<Settings className="h-4 w-4 text-muted-foreground" />
												Organization Settings
											</Link>
										)}
									</div>
									<div className="border-t border-border pt-1">
										<button
											type="button"
											onClick={() => {
												setAvatarMenuOpen(false);
												logout();
											}}
											className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-500/10 dark:text-rose-400"
										>
											<LogOut className="h-4 w-4" />
											Sign out
										</button>
									</div>
								</div>
							)}
						</div>
					</div>
				</header>

				<main className="w-full flex-1 px-4 pb-6 pt-3 sm:px-6">
					{children}
				</main>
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
