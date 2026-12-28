"use client";

import {
	ArrowRight,
	Building2,
	CheckCircle2,
	FolderKanban,
	Layers,
	Plus,
	TrendingUp,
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
	useWorkspaceAnalytics,
	useWorkspaceProjects,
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
	const { data: projects = [] } = useWorkspaceProjects(activeWorkspaceId);
	const { data: analytics } = useWorkspaceAnalytics(activeWorkspaceId);

	const [createOrgOpen, setCreateOrgOpen] = useState(false);
	const [createWsOpen, setCreateWsOpen] = useState(false);

	const activeOrg = orgs.find((o) => o.id === activeOrgId) ?? null;
	const activeWs = workspaces.find((w) => w.id === activeWorkspaceId) ?? null;
	const canCreateWorkspace =
		activeOrg?.myRole === "ORG_OWNER" || activeOrg?.myRole === "ORG_ADMIN";

	const today = new Date();
	const todayFormatted = today.toLocaleDateString("en-US", {
		day: "2-digit",
		month: "long",
		year: "numeric",
	});

	// Build current week day numbers centered on today
	const weekDays = Array.from({ length: 6 }, (_, i) => {
		const d = new Date(today);
		d.setDate(today.getDate() - 2 + i);
		return {
			dayNum: d.getDate(),
			isToday: i === 2,
		};
	});

	const totalTasks = analytics?.summary.totalTasks ?? 0;
	const completedTasks = analytics?.summary.completedTasks ?? 0;
	const inProgressTasks = analytics?.summary.inProgressTasks ?? 0;
	const overdueTasks = analytics?.summary.overdueTasks ?? 0;
	const completionRate = analytics?.summary.completionRate ?? 0;

	return (
		<DashboardShell>
			<div className="w-full space-y-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h1 className="font-heading text-2xl font-bold tracking-tight text-foreground">
						Project Management Dashboard
					</h1>
					{activeWs && (
						<span className="rounded-lg bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
							{activeOrg?.name} · {activeWs.name}
						</span>
					)}
				</div>

				{/* Onboarding if user has no organization */}
				{!orgsLoading && orgs.length === 0 ? (
					<div className="rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center">
						<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent text-primary">
							<Building2 className="h-6 w-6" />
						</div>
						<h2 className="mt-4 font-heading text-xl font-semibold">
							Create your first organization
						</h2>
						<p className="mx-auto mt-1.5 max-w-md text-sm text-muted-foreground">
							Register a company tenant to invite teammates and create isolated
							workspaces.
						</p>
						<Button
							onClick={() => setCreateOrgOpen(true)}
							className="mt-5 h-10 bg-[#7a5357] px-5 text-sm text-white hover:bg-[#664347]"
						>
							<Plus className="mr-2 h-4 w-4" />
							Create organization
						</Button>
					</div>
				) : (
					<>
						{/* Row 1: 4 Stat Cards */}
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Total Projects
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{projects.length}
									</p>
									<p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
										Active in {activeWs?.name ?? "workspace"}
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-100/80 text-[#7a5357] dark:bg-[#7a5357]/25 dark:text-rose-200">
									<FolderKanban className="h-5 w-5" />
								</div>
							</div>

							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Total Tasks
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{totalTasks}
									</p>
									<p className="mt-1 text-xs font-medium text-blue-600 dark:text-blue-400">
										{inProgressTasks} currently in progress
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-100/80 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400">
									<Layers className="h-5 w-5" />
								</div>
							</div>

							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Team Members
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{analytics?.totalMembers ?? 0}
									</p>
									<p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
										{completionRate}% team completion
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100/80 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
									<Users className="h-5 w-5" />
								</div>
							</div>

							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Completed Tasks
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{completedTasks}
									</p>
									<p className="mt-1 text-xs font-medium text-amber-600 dark:text-amber-400">
										{overdueTasks} overdue right now
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100/80 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
									<CheckCircle2 className="h-5 w-5" />
								</div>
							</div>
						</div>

						{activeOrg && !activeWs ? (
							<div className="rounded-2xl border-2 border-dashed border-border bg-card p-8 text-center">
								<h3 className="font-heading text-lg font-semibold">
									No workspace in {activeOrg.name} yet
								</h3>
								<p className="mt-1 text-sm text-muted-foreground">
									{canCreateWorkspace
										? "Create an isolated workspace to start adding project boards and tasks."
										: "Ask your organization admin to add you to a workspace."}
								</p>
								{canCreateWorkspace && (
									<Button
										onClick={() => setCreateWsOpen(true)}
										className="mt-4 bg-[#7a5357] text-white hover:bg-[#664347]"
									>
										<Plus className="mr-2 h-4 w-4" />
										Create workspace
									</Button>
								)}
							</div>
						) : (
							activeWs &&
							activeOrg && (
								/* Row 2: 8-Col Left + 4-Col Right Split */
								<div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
									<div className="space-y-4 xl:col-span-8">
										{/* Workspace Overview Hero Card */}
										<div className="grid grid-cols-1 items-center gap-5 rounded-2xl border border-border bg-card p-5 shadow-2xs md:grid-cols-12 sm:p-6">
											<div className="space-y-3 md:col-span-7">
												<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
													Workspace Task Overview
												</p>
												<h2 className="font-heading text-2xl font-bold leading-snug">
													Keep projects, workflows &amp; deadlines aligned.
												</h2>
												<p className="text-sm leading-relaxed text-muted-foreground">
													Track {projects.length} active project boards across{" "}
													{analytics?.totalMembers ?? 0} workspace members with
													isolated permissions and live audit trails.
												</p>

												<div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
													<span className="rounded-lg bg-[#7a5357] px-2.5 py-1 font-medium text-white">
														{todayFormatted}
													</span>
													<span className="rounded-lg border border-border bg-muted/60 px-2.5 py-1 font-medium">
														{totalTasks} tasks
													</span>
													<span className="rounded-lg border border-border bg-muted/60 px-2.5 py-1 font-medium">
														{completedTasks} completed
													</span>
													<span className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 font-medium text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-300">
														{overdueTasks} overdue
													</span>
												</div>

												<div className="pt-2">
													<Link
														href={`/dashboard/workspaces/${activeWs.id}/projects`}
														className="inline-flex h-10 items-center rounded-xl bg-[#7a5357] px-5 text-sm font-medium text-white shadow-xs transition hover:bg-[#664347]"
													>
														Open Project Boards
														<ArrowRight className="ml-2 h-4 w-4" />
													</Link>
												</div>
											</div>

											<div className="flex h-full flex-col justify-center rounded-2xl bg-gradient-to-br from-[#f2eaeb] via-[#f4f1f4] to-[#e9ecf6] p-6 text-center dark:from-[#261b1e] dark:via-[#1e1b26] dark:to-[#171d2e] md:col-span-5">
												<p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
													Active Workspace
												</p>
												<p className="mt-2 font-heading text-lg font-bold text-foreground">
													{activeWs.name}
												</p>
												<p className="mt-1 text-xs text-muted-foreground">
													Role: {activeWs.myRole} · Org: {activeOrg.name}
												</p>
												<div className="mt-4 flex justify-center gap-1.5">
													<span className="h-1.5 w-6 rounded-full bg-[#7a5357]" />
													<span className="h-1.5 w-2 rounded-full bg-border" />
													<span className="h-1.5 w-2 rounded-full bg-border" />
												</div>
											</div>
										</div>

										{/* Active Projects List */}
										<div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
											<div className="mb-4 flex flex-wrap items-center justify-between gap-3">
												<div>
													<h3 className="font-heading text-lg font-semibold">
														Active Projects
													</h3>
													<p className="text-xs text-muted-foreground">
														{projects.length} project boards in {activeWs.name}
													</p>
												</div>
												<div className="flex items-center gap-2">
													<Link
														href={`/dashboard/workspaces/${activeWs.id}/analytics`}
														className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3 text-xs font-medium hover:bg-muted"
													>
														<TrendingUp className="mr-1.5 h-3.5 w-3.5" />
														Analytics
													</Link>
													<Link
														href={`/dashboard/workspaces/${activeWs.id}/projects`}
														className="inline-flex h-9 items-center rounded-lg bg-[#7a5357] px-3.5 text-xs font-medium text-white hover:bg-[#664347]"
													>
														<Plus className="mr-1.5 h-3.5 w-3.5" />
														Manage Boards
													</Link>
												</div>
											</div>

											{projects.length === 0 ? (
												<div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
													No project boards yet. Open Project Boards to create
													your first board.
												</div>
											) : (
												<div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
													{projects.slice(0, 4).map((proj, idx) => {
														const isEven = idx % 2 === 0;
														return (
															<Link
																key={proj.id}
																href={`/dashboard/workspaces/${activeWs.id}/projects/${proj.id}`}
																className="group rounded-xl border border-border bg-background/50 p-4 transition-all hover:border-[#7a5357]/60 hover:bg-card"
															>
																<div className="flex items-center justify-between gap-2">
																	<div className="flex items-center gap-2">
																		<span className="font-heading text-base font-semibold group-hover:text-primary">
																			{proj.name}
																		</span>
																		<span
																			className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
																				isEven
																					? "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
																					: "bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300"
																			}`}
																		>
																			{proj.key}
																		</span>
																	</div>
																	<span className="text-xs text-muted-foreground">
																		{proj.columns.length} cols
																	</span>
																</div>

																<p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
																	{proj.description ||
																		"Configurable Kanban workflow board"}
																</p>

																<div className="mt-4 space-y-1.5">
																	<div className="flex justify-between text-xs">
																		<span className="text-muted-foreground">
																			Tasks created
																		</span>
																		<span className="font-mono font-semibold">
																			{proj.issueSeq}
																		</span>
																	</div>
																	<div className="h-2 w-full overflow-hidden rounded-full bg-muted">
																		<div
																			className={`h-full rounded-full ${
																				isEven ? "bg-emerald-500" : "bg-amber-500"
																			}`}
																			style={{
																				width: `${Math.min(100, Math.max(18, proj.issueSeq * 15))}%`,
																			}}
																		/>
																	</div>
																</div>
															</Link>
														);
													})}
												</div>
											)}
										</div>
									</div>

									{/* Right 4-Col Panel: Calendar Strip + Team Workload */}
									<div className="space-y-4 rounded-2xl border border-border bg-card p-5 shadow-2xs xl:col-span-4">
										<div className="flex items-center justify-between">
											<div className="flex items-center gap-3">
												<span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent font-heading text-sm font-bold text-primary">
													{user?.name?.slice(0, 2).toUpperCase()}
												</span>
												<div className="min-w-0">
													<p className="truncate text-sm font-semibold">
														{user?.name}
													</p>
													<p className="truncate text-xs text-muted-foreground">
														{activeOrg.myRole}
													</p>
												</div>
											</div>
											<Link
												href={`/dashboard/orgs/${activeOrg.id}/settings`}
												className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium hover:bg-muted"
											>
												Invite
											</Link>
										</div>

										{/* Week Strip */}
										<div className="border-y border-border py-3.5">
											<div className="mb-2.5 flex items-center justify-between text-xs text-muted-foreground">
												<span className="font-medium text-foreground">
													{today.toLocaleDateString("en-US", {
														month: "long",
														year: "numeric",
													})}
												</span>
												<span>This Week</span>
											</div>
											<div className="grid grid-cols-6 gap-1 text-center">
												{weekDays.map((d) => (
													<div
														key={d.dayNum}
														className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
															d.isToday
																? "bg-[#7a5357] font-bold text-white shadow-xs"
																: "text-muted-foreground"
														}`}
													>
														{d.dayNum}
													</div>
												))}
											</div>
										</div>

										{/* Team Workload List */}
										<div>
											<div className="mb-3 flex items-center justify-between">
												<h3 className="font-heading text-sm font-semibold">
													Team Workload ({analytics?.memberWorkload.length ?? 0})
												</h3>
												<Link
													href={`/dashboard/workspaces/${activeWs.id}/settings`}
													className="text-xs font-medium text-primary hover:underline"
												>
													Manage
												</Link>
											</div>

											<div className="space-y-2.5">
												{!analytics || analytics.memberWorkload.length === 0 ? (
													<p className="rounded-xl bg-muted/50 p-4 text-center text-xs text-muted-foreground">
														No member task metrics yet.
													</p>
												) : (
													analytics.memberWorkload.map((member) => (
														<div
															key={member.user.id}
															className="rounded-xl border border-border/60 bg-muted/40 p-3.5"
														>
															<div className="flex items-center justify-between gap-2">
																<p className="truncate text-sm font-medium">
																	{member.user.name}
																</p>
																<span className="rounded bg-card px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground">
																	{member.completedCount}/{member.assignedCount} done
																</span>
															</div>
															<div className="mt-2 flex items-center justify-between gap-3">
																<span className="rounded border border-border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
																	{member.role}
																</span>
																<div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
																	<div
																		className="h-full rounded-full bg-[#7a5357]"
																		style={{
																			width: `${member.completionRate}%`,
																		}}
																	/>
																</div>
																<span className="font-mono text-[11px] font-medium text-muted-foreground">
																	{member.completionRate}%
																</span>
															</div>
														</div>
													))
												)}
											</div>
										</div>
									</div>
								</div>
							)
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
