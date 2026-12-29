"use client";

import { useState } from "react";
import Link from "next/link";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { Navbar } from "@/components/landing/Navbar";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const capabilities = [
	{
		title: "Organization & tenant isolation",
		body: "Register a company once, then split Engineering, Design, and Client work into isolated workspaces. Non-members cannot query or touch workspace data.",
	},
	{
		title: "Configurable workflow columns",
		body: "Rename, recolor, add, or reorder board columns per project. Map custom columns to Todo, In Progress, or Done so metrics stay accurate.",
	},
	{
		title: "Sequential keys & deadlines",
		body: "Tasks receive atomic project keys like ENG-42 inside a database transaction, with workspace-validated assignees and overdue detection.",
	},
	{
		title: "Comments & cloud attachments",
		body: "Discuss decisions inside task threads and attach screenshots, PDFs, or spreadsheets stored directly on Cloudinary.",
	},
	{
		title: "Automatic audit trail",
		body: "Every column change, reassignment, priority edit, and file upload writes an immutable activity entry with actor and timestamp.",
	},
	{
		title: "Analytics & CSV export",
		body: "Track completion percentages, 7-day throughput, overdue counts, and member workload—or export any project board to CSV in one click.",
	},
];

const rolePermissions = [
	{
		role: "Organization Owner",
		scope: "Tenant root",
		permissions: [
			"Create and delete workspaces across the organization",
			"Invite teammates via expiring email tokens",
			"Promote or demote organization admins (last-owner protected)",
		],
	},
	{
		role: "Workspace Admin",
		scope: "Isolated workspace",
		permissions: [
			"Create project boards and customize workflow columns",
			"Add organization members to the workspace and assign roles",
			"Delete any task, comment, or attachment inside the workspace",
		],
	},
	{
		role: "Member",
		scope: "Isolated workspace",
		permissions: [
			"Create tasks, update deadlines, and drag cards across columns",
			"Post comments, upload files, and edit their own replies",
			"Delete tasks they personally reported",
		],
	},
	{
		role: "Viewer",
		scope: "Read-only access",
		permissions: [
			"Inspect Kanban boards, task details, comments, and files",
			"View team productivity charts and export CSV reports",
			"Blocked from mutating boards, columns, or tasks",
		],
	},
];

export default function HomePage() {
	const [selectedRole, setSelectedRole] = useState(0);
	const currentRole = rolePermissions[selectedRole];

	return (
		<div className="min-h-screen bg-white text-zinc-950">
			<Navbar />

			{/* Hero: Asymmetric Split */}
			<section className="border-b border-zinc-200 py-14 sm:py-20">
				<div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12">
					<div className="lg:col-span-5">
						<h1 className="text-3xl font-semibold tracking-tight text-zinc-950 sm:text-[42px] sm:leading-[1.12]">
							Run every team&apos;s projects without crossing wires.
						</h1>

						<p className="mt-5 text-[15px] leading-relaxed text-zinc-600">
							Businesses outgrow scattered spreadsheets and rigid task boards.
							SprintDesk organizes teams into isolated workspaces with custom
							workflows, file attachments, audit logs, and workload analytics.
						</p>

						<div className="mt-7 flex flex-wrap items-center gap-3">
							<Link
								href="/register"
								className={cn(
									buttonVariants({ size: "lg" }),
									"h-10 rounded-md bg-zinc-950 px-5 text-sm font-medium text-white hover:bg-zinc-800",
								)}
							>
								Create an organization
							</Link>
							<Link
								href="/login?demo=1"
								className={cn(
									buttonVariants({ variant: "outline", size: "lg" }),
									"h-10 rounded-md border-zinc-300 px-5 text-sm font-medium text-zinc-800 hover:bg-zinc-50",
								)}
							>
								Open demo account
							</Link>
						</div>

						<p className="mt-5 text-xs text-zinc-500">
							Try switching workspaces on the right to preview isolated roles.
						</p>
					</div>

					<div className="lg:col-span-7">
						<HeroPreview />
					</div>
				</div>
			</section>

			{/* Capabilities: Hairline Architectural Grid */}
			<section id="capabilities" className="border-b border-zinc-200">
				<div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
					<h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
						Built for multi-team operations
					</h2>
					<p className="mt-1.5 max-w-xl text-sm text-zinc-500">
						Every capability maps directly to how growing organizations separate
						permissions, track deliverables, and measure output.
					</p>
				</div>

				<div className="border-t border-zinc-200">
					<div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-zinc-200 md:grid-cols-3 md:divide-x md:divide-y-0">
						{capabilities.slice(0, 3).map((cap) => (
							<div key={cap.title} className="p-6 sm:p-8">
								<h3 className="text-sm font-semibold text-zinc-950">
									{cap.title}
								</h3>
								<p className="mt-2 text-sm leading-relaxed text-zinc-600">
									{cap.body}
								</p>
							</div>
						))}
					</div>
				</div>

				<div className="border-t border-zinc-200">
					<div className="mx-auto grid max-w-6xl grid-cols-1 divide-y divide-zinc-200 md:grid-cols-3 md:divide-x md:divide-y-0">
						{capabilities.slice(3, 6).map((cap) => (
							<div key={cap.title} className="p-6 sm:p-8">
								<h3 className="text-sm font-semibold text-zinc-950">
									{cap.title}
								</h3>
								<p className="mt-2 text-sm leading-relaxed text-zinc-600">
									{cap.body}
								</p>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Interactive RBAC & Task Audit Preview */}
			<section id="permissions" className="border-b border-zinc-200 bg-zinc-50/60 py-16">
				<div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
					<div className="lg:col-span-6">
						<h2 className="text-xl font-semibold tracking-tight text-zinc-950 sm:text-2xl">
							Enforced permissions at every boundary
						</h2>
						<p className="mt-2 text-sm text-zinc-600">
							Select a role to inspect what that user can and cannot do inside a
							workspace.
						</p>

						<div className="mt-6 flex flex-wrap gap-2">
							{rolePermissions.map((item, idx) => (
								<button
									key={item.role}
									type="button"
									onClick={() => setSelectedRole(idx)}
									className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
										selectedRole === idx
											? "border-zinc-950 bg-zinc-950 text-white"
											: "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
									}`}
								>
									{item.role}
								</button>
							))}
						</div>

						<div className="mt-5 rounded-lg border border-zinc-200 bg-white p-5">
							<div className="flex items-center justify-between border-b border-zinc-100 pb-3">
								<span className="text-sm font-semibold text-zinc-950">
									{currentRole.role}
								</span>
								<span className="font-mono text-xs text-zinc-500">
									{currentRole.scope}
								</span>
							</div>
							<ul className="mt-3.5 space-y-2.5 text-sm text-zinc-600">
								{currentRole.permissions.map((perm) => (
									<li key={perm} className="flex items-start gap-2.5">
										<span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
										<span>{perm}</span>
									</li>
								))}
							</ul>
						</div>
					</div>

					{/* Task Activity Sample */}
					<div className="lg:col-span-6">
						<div className="rounded-lg border border-zinc-200 bg-white">
							<div className="border-b border-zinc-200 px-5 py-4">
								<div className="flex items-center justify-between text-xs text-zinc-500">
									<span className="font-mono">ENG-42 · Core API</span>
									<span>Due Dec 30</span>
								</div>
								<p className="mt-1.5 text-sm font-semibold text-zinc-950">
									Atomic task sequence counter inside transaction
								</p>
							</div>

							<div className="border-b border-zinc-100 px-5 py-3.5">
								<p className="mb-2 text-xs font-medium text-zinc-500">
									Attachment
								</p>
								<div className="flex items-center justify-between rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs">
									<span className="font-medium text-zinc-800">
										schema-diagram-v2.pdf
									</span>
									<span className="font-mono text-zinc-400">1.4 MB</span>
								</div>
							</div>

							<div className="px-5 py-4">
								<p className="mb-3 text-xs font-medium text-zinc-500">
									Activity log
								</p>
								<div className="space-y-3 text-xs text-zinc-600">
									<div className="flex items-center justify-between">
										<span>
											<strong className="text-zinc-900">Siam Ahmed</strong>{" "}
											moved task from To Do to In Progress
										</span>
										<span className="font-mono text-zinc-400">14m ago</span>
									</div>
									<div className="flex items-center justify-between">
										<span>
											<strong className="text-zinc-900">Rahim Dev</strong>{" "}
											attached schema-diagram-v2.pdf
										</span>
										<span className="font-mono text-zinc-400">1h ago</span>
									</div>
									<div className="flex items-center justify-between">
										<span>
											<strong className="text-zinc-900">Siam Ahmed</strong>{" "}
											changed priority to High
										</span>
										<span className="font-mono text-zinc-400">3h ago</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Analytics Section */}
			<section id="analytics" className="bg-zinc-950 py-16 text-white">
				<div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
					<div className="lg:col-span-5">
						<h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
							See workload before deadlines slip.
						</h2>
						<p className="mt-3 text-sm leading-relaxed text-zinc-400">
							Workspace and project analytics aggregate completion rates,
							overdue counts, 7-day throughput, and per-member delivery directly
							from PostgreSQL—ready to inspect or export as CSV.
						</p>
					</div>

					<div className="lg:col-span-7">
						<div className="overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900">
							<div className="grid grid-cols-4 divide-x divide-zinc-800 border-b border-zinc-800 text-left">
								<div className="p-4">
									<p className="text-[11px] text-zinc-400">Total tasks</p>
									<p className="mt-1 font-mono text-xl font-semibold tabular-nums">
										124
									</p>
								</div>
								<div className="p-4">
									<p className="text-[11px] text-zinc-400">Completed</p>
									<p className="mt-1 font-mono text-xl font-semibold tabular-nums text-emerald-400">
										82%
									</p>
								</div>
								<div className="p-4">
									<p className="text-[11px] text-zinc-400">In progress</p>
									<p className="mt-1 font-mono text-xl font-semibold tabular-nums text-blue-400">
										18
									</p>
								</div>
								<div className="p-4">
									<p className="text-[11px] text-zinc-400">Overdue</p>
									<p className="mt-1 font-mono text-xl font-semibold tabular-nums text-rose-400">
										3
									</p>
								</div>
							</div>

							<div className="divide-y divide-zinc-800/80 text-xs">
								<div className="flex items-center justify-between px-4 py-3">
									<span className="font-medium text-zinc-200">Siam Ahmed</span>
									<div className="flex items-center gap-4">
										<div className="h-1.5 w-32 overflow-hidden rounded-full bg-zinc-800">
											<div className="h-full w-[88%] bg-blue-500" />
										</div>
										<span className="w-16 text-right font-mono text-zinc-400 tabular-nums">
											22 / 25
										</span>
									</div>
								</div>
								<div className="flex items-center justify-between px-4 py-3">
									<span className="font-medium text-zinc-200">Rahim Dev</span>
									<div className="flex items-center gap-4">
										<div className="h-1.5 w-32 overflow-hidden rounded-full bg-zinc-800">
											<div className="h-full w-[76%] bg-emerald-500" />
										</div>
										<span className="w-16 text-right font-mono text-zinc-400 tabular-nums">
											19 / 25
										</span>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</section>

			{/* Quiet Closing Strip & Footer */}
			<section className="border-b border-zinc-200 py-12">
				<div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
					<div>
						<h2 className="text-lg font-semibold text-zinc-950">
							Set up your organization in under a minute.
						</h2>
						<p className="mt-1 text-sm text-zinc-500">
							Register with email verification or sign in directly with the
							seeded demo account.
						</p>
					</div>
					<div className="flex items-center gap-3">
						<Link
							href="/register"
							className={cn(
								buttonVariants({ size: "sm" }),
								"h-9 rounded-md bg-zinc-950 px-4 text-xs font-medium text-white hover:bg-zinc-800",
							)}
						>
							Create account
						</Link>
						<Link
							href="/login"
							className={cn(
								buttonVariants({ variant: "outline", size: "sm" }),
								"h-9 rounded-md px-4 text-xs font-medium",
							)}
						>
							Demo sign in
						</Link>
					</div>
				</div>
			</section>

			<footer className="py-6">
				<div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-xs text-zinc-500 sm:flex-row sm:px-6">
					<span className="font-medium text-zinc-700">SprintDesk</span>
					<span>Next.js · Express · Prisma · PostgreSQL</span>
				</div>
			</footer>
		</div>
	);
}