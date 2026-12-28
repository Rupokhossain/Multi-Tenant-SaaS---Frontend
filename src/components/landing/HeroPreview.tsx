"use client";

import { Lock, Paperclip } from "lucide-react";
import { useState } from "react";

type WorkspaceKey = "engineering" | "design" | "client";

const workspaces: Record<
	WorkspaceKey,
	{
		name: string;
		project: string;
		role: "ADMIN" | "MEMBER" | "VIEWER";
		canEdit: boolean;
		columns: Array<{
			title: string;
			dot: string;
			tasks: Array<{
				key: string;
				title: string;
				tag: string;
				due?: string;
				attachments?: number;
			}>;
		}>;
	}
> = {
	engineering: {
		name: "Engineering",
		project: "Core API · KEY: ENG",
		role: "ADMIN",
		canEdit: true,
		columns: [
			{
				title: "In Progress",
				dot: "bg-blue-600",
				tasks: [
					{
						key: "ENG-42",
						title: "Atomic task sequence counter inside transaction",
						tag: "High",
						due: "Due tomorrow",
						attachments: 2,
					},
					{
						key: "ENG-45",
						title: "Redis OTP cooldown rate limiter",
						tag: "Medium",
					},
				],
			},
			{
				title: "QA Testing",
				dot: "bg-amber-500",
				tasks: [
					{
						key: "ENG-39",
						title: "Cross-workspace RBAC middleware checks",
						tag: "Urgent",
						due: "Overdue",
						attachments: 1,
					},
				],
			},
		],
	},
	design: {
		name: "Product Design",
		project: "Design System · KEY: DSN",
		role: "MEMBER",
		canEdit: true,
		columns: [
			{
				title: "Backlog",
				dot: "bg-zinc-400",
				tasks: [
					{
						key: "DSN-11",
						title: "Audit keyboard focus states in task drawer",
						tag: "Medium",
					},
				],
			},
			{
				title: "Review",
				dot: "bg-blue-600",
				tasks: [
					{
						key: "DSN-08",
						title: "Workflow column color tokens & contrast",
						tag: "High",
						due: "Due Fri",
						attachments: 3,
					},
				],
			},
		],
	},
	client: {
		name: "Client Portal",
		project: "Q4 Delivery · KEY: CLT",
		role: "VIEWER",
		canEdit: false,
		columns: [
			{
				title: "In Review",
				dot: "bg-amber-500",
				tasks: [
					{
						key: "CLT-04",
						title: "Staging deployment sign-off & CSV export",
						tag: "High",
						attachments: 1,
					},
				],
			},
			{
				title: "Shipped",
				dot: "bg-emerald-600",
				tasks: [
					{
						key: "CLT-01",
						title: "Initial organization & invite onboarding",
						tag: "Low",
					},
				],
			},
		],
	},
};

export function HeroPreview() {
	const [activeWs, setActiveWs] = useState<WorkspaceKey>("engineering");
	const current = workspaces[activeWs];

	return (
		<div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">
			{/* Top Tenant Switcher Strip */}
			<div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 bg-zinc-50 px-4 py-2.5">
				<div className="flex items-center gap-1.5 text-xs">
					<span className="font-medium text-zinc-400">TechBD /</span>
					<div className="flex items-center gap-1">
						{(Object.keys(workspaces) as WorkspaceKey[]).map((key) => {
							const ws = workspaces[key];
							const isActive = activeWs === key;
							return (
								<button
									key={key}
									type="button"
									onClick={() => setActiveWs(key)}
									className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
										isActive
											? "bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200"
											: "text-zinc-500 hover:text-zinc-900"
									}`}
								>
									{ws.name}
								</button>
							);
						})}
					</div>
				</div>

				<div className="flex items-center gap-2 text-[11px]">
					{!current.canEdit && (
						<span className="inline-flex items-center gap-1 text-zinc-500">
							<Lock className="h-3 w-3" /> Read-only
						</span>
					)}
					<span className="rounded border border-zinc-200 bg-white px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700">
						Role: {current.role}
					</span>
				</div>
			</div>

			{/* Project Header */}
			<div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3">
				<div>
					<p className="text-xs font-semibold text-zinc-900">
						{current.project}
					</p>
				</div>
				<span
					className={`rounded px-2 py-0.5 text-[11px] font-medium ${
						current.canEdit
							? "bg-blue-50 text-blue-700"
							: "bg-zinc-100 text-zinc-500"
					}`}
				>
					{current.canEdit ? "+ Add task enabled" : "Editing locked for Viewer"}
				</span>
			</div>

			{/* Board Columns */}
			<div className="grid grid-cols-1 gap-3 bg-zinc-50/40 p-4 sm:grid-cols-2">
				{current.columns.map((col) => (
					<div
						key={col.title}
						className="rounded-lg border border-zinc-200/80 bg-zinc-50/80 p-3"
					>
						<div className="mb-2.5 flex items-center justify-between text-xs font-medium text-zinc-700">
							<span className="flex items-center gap-2">
								<span className={`h-2 w-2 rounded-full ${col.dot}`} />
								{col.title}
							</span>
							<span className="font-mono text-[11px] text-zinc-400">
								{col.tasks.length}
							</span>
						</div>

						<div className="space-y-2">
							{col.tasks.map((task) => (
								<div
									key={task.key}
									className="rounded-md border border-zinc-200 bg-white p-3"
								>
									<div className="mb-1.5 flex items-center justify-between text-[11px]">
										<span className="font-mono text-zinc-400">{task.key}</span>
										<span
											className={`font-medium ${
												task.tag === "Urgent"
													? "text-rose-600"
													: task.tag === "High"
														? "text-amber-600"
														: "text-zinc-500"
											}`}
										>
											{task.tag}
										</span>
									</div>
									<p className="text-[13px] font-medium leading-snug text-zinc-900">
										{task.title}
									</p>
									{(task.due || task.attachments) && (
										<div className="mt-2.5 flex items-center justify-between text-[11px] text-zinc-400">
											<span
												className={
													task.due === "Overdue"
														? "font-medium text-rose-600"
														: ""
												}
											>
												{task.due ?? ""}
											</span>
											{task.attachments && (
												<span className="inline-flex items-center gap-1">
													<Paperclip className="h-3 w-3" />
													{task.attachments}
												</span>
											)}
										</div>
									)}
								</div>
							))}
						</div>
					</div>
				))}
			</div>
		</div>
	);
}