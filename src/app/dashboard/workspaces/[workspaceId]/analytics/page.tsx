"use client";

import { useQuery } from "@tanstack/react-query";
import {
	AlertTriangle,
	ArrowLeft,
	CheckCircle2,
	FolderKanban,
	Layers,
	Loader2,
	TrendingUp,
	UserX,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useProjectAnalytics } from "@/features/projects/useProjectQueries";
import {
	useWorkspaceAnalytics,
	useWorkspaceProjects,
} from "@/features/tenant/useTenantQueries";
import { api } from "@/lib/api";
import { useTenantStore } from "@/store/useTenantStore";
import type { IApiResponse, IWorkspace, TaskPriority } from "@/types";

const priorityMeta: Array<{
	key: TaskPriority;
	label: string;
	barColor: string;
}> = [
	{ key: "URGENT", label: "Urgent", barColor: "bg-rose-500" },
	{ key: "HIGH", label: "High", barColor: "bg-amber-500" },
	{ key: "MEDIUM", label: "Medium", barColor: "bg-sky-500" },
	{ key: "LOW", label: "Low", barColor: "bg-slate-400" },
];

export default function WorkspaceAnalyticsPage() {
	const { workspaceId } = useParams<{ workspaceId: string }>();
	const setActiveWorkspaceId = useTenantStore((s) => s.setActiveWorkspaceId);
	const [selectedProjectId, setSelectedProjectId] = useState<string>("");

	useEffect(() => {
		if (workspaceId) {
			setActiveWorkspaceId(workspaceId);
		}
	}, [workspaceId, setActiveWorkspaceId]);

	const { data: workspace } = useQuery({
		queryKey: ["workspace", workspaceId],
		enabled: Boolean(workspaceId),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IWorkspace>>(
				`/workspaces/${workspaceId}`,
			);
			return res.data.data;
		},
	});

	const { data: projects = [] } = useWorkspaceProjects(workspaceId);
	const { data: wsAnalytics, isLoading: wsLoading } =
		useWorkspaceAnalytics(workspaceId);
	const { data: projAnalytics, isLoading: projLoading } = useProjectAnalytics(
		selectedProjectId || null,
	);

	const activeData = selectedProjectId ? projAnalytics : wsAnalytics;
	const isLoading = selectedProjectId ? projLoading : wsLoading;

	const totalTasks = activeData?.summary.totalTasks ?? 0;
	const maxThroughput = Math.max(
		1,
		...(activeData?.weeklyThroughput.map((d) => d.completedCount) ?? [1]),
	);

	// Donut ring math (radius 44 => circumference ~ 276.46)
	const radius = 44;
	const circumference = 2 * Math.PI * radius;
	const completionRate = activeData?.summary.completionRate ?? 0;
	const dashOffset = circumference - (completionRate / 100) * circumference;

	return (
		<DashboardShell>
			<div className="space-y-5">
				{/* Header + Scope Switcher */}
				<div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
					<div>
						<Link
							href="/dashboard"
							className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
						>
							<ArrowLeft className="h-3.5 w-3.5" />
							Back to Overview
						</Link>
						<h1 className="font-heading mt-1.5 text-2xl font-bold tracking-tight">
							Analytics &amp; Productivity
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							{workspace?.name ?? "Workspace"} — live completion metrics,
							throughput trends, and team workload distribution.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2.5">
						<select
							value={selectedProjectId}
							onChange={(e) => setSelectedProjectId(e.target.value)}
							className="h-10 rounded-xl border border-input bg-background px-3.5 text-sm font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
						>
							<option value="">Entire Workspace ({projects.length} boards)</option>
							{projects.map((p) => (
								<option key={p.id} value={p.id}>
									[{p.key}] {p.name}
								</option>
							))}
						</select>

						<Link
							href={`/dashboard/workspaces/${workspaceId}/projects`}
							className="inline-flex h-10 items-center rounded-xl bg-[#7a5357] px-4 text-sm font-medium text-white hover:bg-[#664347]"
						>
							<FolderKanban className="mr-2 h-4 w-4" />
							Project Boards
						</Link>
					</div>
				</div>

				{isLoading || !activeData ? (
					<div className="flex items-center justify-center rounded-2xl border border-border bg-card py-24">
						<Loader2 className="h-7 w-7 animate-spin text-[#7a5357]" />
					</div>
				) : (
					<>
						{/* Summary KPI Cards */}
						<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Total Tasks
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{activeData.summary.totalTasks}
									</p>
									<p className="mt-1 text-xs text-muted-foreground">
										{activeData.summary.todoTasks} To Do ·{" "}
										{activeData.summary.inProgressTasks} Active
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#7a5357]/15 text-[#7a5357] dark:bg-[#7a5357]/25 dark:text-[#e3b8bc]">
									<Layers className="h-5 w-5" />
								</div>
							</div>

							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Completion Rate
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{completionRate}%
									</p>
									<p className="mt-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
										{activeData.summary.completedTasks} tasks completed
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
									<CheckCircle2 className="h-5 w-5" />
								</div>
							</div>

							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Overdue Tasks
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{activeData.summary.overdueTasks}
									</p>
									<p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
										Needs immediate attention
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
									<AlertTriangle className="h-5 w-5" />
								</div>
							</div>

							<div className="flex items-center justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<div>
									<p className="text-xs font-medium text-muted-foreground">
										Unassigned Tasks
									</p>
									<p className="mt-1 font-heading text-2xl font-bold">
										{activeData.summary.unassignedTasks}
									</p>
									<p className="mt-1 text-xs text-muted-foreground">
										Ready for delegation
									</p>
								</div>
								<div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400">
									<UserX className="h-5 w-5" />
								</div>
							</div>
						</div>

						{/* Charts Row */}
						<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
							{/* Weekly Throughput Chart */}
							<div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-5">
								<div className="mb-4 flex items-center justify-between">
									<div>
										<h2 className="font-heading text-base font-bold">
											7-Day Completion Throughput
										</h2>
										<p className="text-xs text-muted-foreground">
											Completed tasks per day over the last week
										</p>
									</div>
									<TrendingUp className="h-4 w-4 text-[#7a5357] dark:text-[#e3b8bc]" />
								</div>

								<div className="flex h-48 items-end justify-between gap-2 pt-4">
									{activeData.weeklyThroughput.map((day) => {
										const pct = Math.round(
											(day.completedCount / maxThroughput) * 100,
										);
										const label = new Date(
											`${day.date}T00:00:00Z`,
										).toLocaleDateString("en-US", {
											weekday: "short",
											timeZone: "UTC",
										});
										return (
											<div
												key={day.date}
												className="flex flex-1 flex-col items-center gap-2"
											>
												<span className="font-mono text-[11px] font-semibold text-foreground">
													{day.completedCount}
												</span>
												<div className="flex h-32 w-full max-w-[36px] items-end rounded-lg bg-muted/60 p-1">
													<div
														className="w-full rounded-md bg-gradient-to-t from-[#7a5357] to-[#b8868b] transition-all duration-500"
														style={{
															height: `${day.completedCount === 0 ? 6 : Math.max(14, pct)}%`,
														}}
														title={`${day.date}: ${day.completedCount} completed`}
													/>
												</div>
												<span className="text-[11px] text-muted-foreground">
													{label}
												</span>
											</div>
										);
									})}
								</div>
							</div>

							{/* Completion Donut + Category Split */}
							<div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-3">
								<h2 className="font-heading text-base font-bold">
									Workflow Split
								</h2>
								<p className="text-xs text-muted-foreground">
									Distribution across column categories
								</p>

								<div className="my-5 flex items-center justify-center">
									<div className="relative flex h-28 w-28 items-center justify-center">
										<svg className="-rotate-90 h-28 w-28" viewBox="0 0 100 100">
											<circle
												cx="50"
												cy="50"
												r={radius}
												stroke="currentColor"
												strokeWidth="10"
												fill="transparent"
												className="text-muted"
											/>
											<circle
												cx="50"
												cy="50"
												r={radius}
												stroke="#7a5357"
												strokeWidth="10"
												strokeLinecap="round"
												fill="transparent"
												strokeDasharray={circumference}
												strokeDashoffset={dashOffset}
											/>
										</svg>
										<div className="absolute text-center">
											<p className="font-heading text-xl font-bold">
												{completionRate}%
											</p>
											<p className="text-[10px] text-muted-foreground">Done</p>
										</div>
									</div>
								</div>

								<div className="space-y-2 text-xs">
									<div className="flex items-center justify-between">
										<span className="flex items-center gap-2 text-muted-foreground">
											<span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
											To Do
										</span>
										<span className="font-mono font-semibold">
											{activeData.byCategory.TODO}
										</span>
									</div>
									<div className="flex items-center justify-between">
										<span className="flex items-center gap-2 text-muted-foreground">
											<span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
											In Progress
										</span>
										<span className="font-mono font-semibold">
											{activeData.byCategory.IN_PROGRESS}
										</span>
									</div>
									<div className="flex items-center justify-between">
										<span className="flex items-center gap-2 text-muted-foreground">
											<span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
											Done
										</span>
										<span className="font-mono font-semibold">
											{activeData.byCategory.DONE}
										</span>
									</div>
								</div>
							</div>

							{/* Priority Breakdown */}
							<div className="rounded-2xl border border-border bg-card p-5 shadow-2xs lg:col-span-4">
								<h2 className="font-heading text-base font-bold">
									Priority Breakdown
								</h2>
								<p className="text-xs text-muted-foreground">
									Task volume segmented by urgency
								</p>

								<div className="mt-5 space-y-4">
									{priorityMeta.map((item) => {
										const count = activeData.byPriority[item.key] ?? 0;
										const pct =
											totalTasks > 0
												? Math.round((count / totalTasks) * 100)
												: 0;
										return (
											<div key={item.key} className="space-y-1.5">
												<div className="flex items-center justify-between text-xs">
													<span className="font-medium">{item.label}</span>
													<span className="font-mono text-muted-foreground">
														{count} ({pct}%)
													</span>
												</div>
												<div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
													<div
														className={`h-full rounded-full ${item.barColor}`}
														style={{ width: `${pct}%` }}
													/>
												</div>
											</div>
										);
									})}
								</div>
							</div>
						</div>

						{/* Per-Column Breakdown (only when a specific project is selected) */}
						{projAnalytics && selectedProjectId && (
							<div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
								<h2 className="font-heading text-base font-bold">
									Workflow Columns — {projAnalytics.project.name}
								</h2>
								<div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
									{projAnalytics.byColumn.map((col) => (
										<div
											key={col.id}
											className="rounded-xl border border-border bg-background/60 p-3.5"
										>
											<div className="flex items-center gap-2">
												<span
													className="h-2.5 w-2.5 rounded-full"
													style={{ backgroundColor: col.color || "#7a5357" }}
												/>
												<span className="truncate text-xs font-semibold">
													{col.name}
												</span>
											</div>
											<p className="mt-2 font-heading text-2xl font-bold">
												{col.taskCount}
											</p>
											<p className="text-[11px] text-muted-foreground">
												{col.category}
											</p>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Team Workload Table */}
						<div className="rounded-2xl border border-border bg-card p-5 shadow-2xs">
							<div className="mb-4">
								<h2 className="font-heading text-base font-bold">
									Team Member Workload
								</h2>
								<p className="text-xs text-muted-foreground">
									Assigned vs completed tasks across workspace members
								</p>
							</div>

							{activeData.memberWorkload.length === 0 ? (
								<p className="py-6 text-center text-sm text-muted-foreground">
									No member workload data available.
								</p>
							) : (
								<div className="overflow-x-auto">
									<table className="w-full min-w-[600px] text-left text-sm">
										<thead>
											<tr className="border-b border-border text-xs uppercase text-muted-foreground">
												<th className="pb-3 font-medium">Member</th>
												<th className="pb-3 font-medium">Role</th>
												<th className="pb-3 font-medium">Assigned</th>
												<th className="pb-3 font-medium">Completed</th>
												<th className="pb-3 font-medium">Overdue</th>
												<th className="pb-3 font-medium">Completion Rate</th>
											</tr>
										</thead>
										<tbody className="divide-y divide-border">
											{activeData.memberWorkload.map((row) => (
												<tr key={row.user.id}>
													<td className="py-3">
														<div className="flex items-center gap-2.5">
															<span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#7a5357] text-xs font-bold text-white">
																{row.user.name.charAt(0).toUpperCase()}
															</span>
															<div>
																<p className="font-medium text-foreground">
																	{row.user.name}
																</p>
																<p className="text-xs text-muted-foreground">
																	{row.user.email}
																</p>
															</div>
														</div>
													</td>
													<td className="py-3">
														<span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">
															{row.role}
														</span>
													</td>
													<td className="py-3 font-mono font-semibold">
														{row.assignedCount}
													</td>
													<td className="py-3 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
														{row.completedCount}
													</td>
													<td className="py-3 font-mono font-semibold text-rose-600 dark:text-rose-400">
														{row.overdueCount}
													</td>
													<td className="py-3">
														<div className="flex items-center gap-2.5">
															<div className="h-2 w-24 overflow-hidden rounded-full bg-muted">
																<div
																	className="h-full rounded-full bg-[#7a5357]"
																	style={{ width: `${row.completionRate}%` }}
																/>
															</div>
															<span className="font-mono text-xs font-semibold">
																{row.completionRate}%
															</span>
														</div>
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
						</div>
					</>
				)}
			</div>
		</DashboardShell>
	);
}
