"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import {
	ArrowRight,
	BarChart3,
	FolderKanban,
	Loader2,
	Plus,
	Search,
	Settings,
	Trash2,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	useCreateProject,
	useDeleteProject,
} from "@/features/projects/useProjectQueries";
import { useWorkspaceProjects } from "@/features/tenant/useTenantQueries";
import { api } from "@/lib/api";
import { useTenantStore } from "@/store/useTenantStore";
import type { IApiResponse, IWorkspace } from "@/types";

const createProjectSchema = z.object({
	name: z
		.string()
		.min(2, "Project name must be at least 2 characters")
		.max(80, "Project name cannot exceed 80 characters"),
	key: z
		.string()
		.trim()
		.toUpperCase()
		.min(2, "Project key must be 2 to 6 characters")
		.max(6, "Project key must be 2 to 6 characters")
		.regex(
			/^[A-Z0-9]+$/,
			"Use uppercase letters and numbers only (e.g. WEB, API2)",
		),
	description: z.string().max(400, "Description is too long").optional(),
});

type CreateProjectValues = z.infer<typeof createProjectSchema>;

export default function WorkspaceProjectsPage() {
	const { workspaceId } = useParams<{ workspaceId: string }>();
	const setActiveWorkspaceId = useTenantStore((s) => s.setActiveWorkspaceId);

	const [searchTerm, setSearchTerm] = useState("");
	const [createOpen, setCreateOpen] = useState(false);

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

	const { data: projects = [], isLoading } = useWorkspaceProjects(workspaceId);
	const createProject = useCreateProject(workspaceId);
	const deleteProject = useDeleteProject(workspaceId);

	const isAdmin = workspace?.myRole === "ADMIN";

	const filteredProjects = useMemo(() => {
		const term = searchTerm.trim().toLowerCase();
		if (!term) return projects;
		return projects.filter(
			(p) =>
				p.name.toLowerCase().includes(term) ||
				p.key.toLowerCase().includes(term) ||
				p.description?.toLowerCase().includes(term),
		);
	}, [projects, searchTerm]);

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<CreateProjectValues>({
		resolver: zodResolver(createProjectSchema),
		defaultValues: { name: "", key: "", description: "" },
	});

	const onSubmit = (values: CreateProjectValues) => {
		createProject.mutate(
			{
				name: values.name,
				key: values.key.toUpperCase(),
				description: values.description || undefined,
			},
			{
				onSuccess: () => {
					reset();
					setCreateOpen(false);
				},
			},
		);
	};

	return (
		<DashboardShell>
			<div className="space-y-5">
				{/* Header */}
				<div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6">
					<div>
						<div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
							<span>{workspace?.name ?? "Workspace"}</span>
							<span>/</span>
							<span className="text-foreground">Project Boards</span>
						</div>
						<h1 className="font-heading mt-1 text-2xl font-bold tracking-tight">
							Project Boards
						</h1>
						<p className="mt-1 text-sm text-muted-foreground">
							Open a board to manage tasks with Kanban drag-and-drop, workflow
							columns, file attachments, and CSV export.
						</p>
					</div>

					<div className="flex flex-wrap items-center gap-2.5">
						<Link
							href={`/dashboard/workspaces/${workspaceId}/analytics`}
							className="inline-flex h-10 items-center rounded-xl border border-border bg-background px-3.5 text-sm font-medium hover:bg-muted"
						>
							<BarChart3 className="mr-2 h-4 w-4 text-muted-foreground" />
							Analytics
						</Link>
						{isAdmin && (
							<Link
								href={`/dashboard/workspaces/${workspaceId}/settings`}
								className="inline-flex h-10 items-center rounded-xl border border-border bg-background px-3.5 text-sm font-medium hover:bg-muted"
							>
								<Settings className="mr-2 h-4 w-4 text-muted-foreground" />
								Settings
							</Link>
						)}
						{isAdmin && (
							<Button
								onClick={() => setCreateOpen(true)}
								className="h-10 rounded-xl bg-[#7a5357] px-4 text-sm font-medium text-white hover:bg-[#664347]"
							>
								<Plus className="mr-1.5 h-4 w-4" />
								New Project Board
							</Button>
						)}
					</div>
				</div>

				{/* Search Bar */}
				<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
					<div className="relative w-full max-w-sm">
						<Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder="Search boards by name or key..."
							className="h-10 rounded-xl pl-9"
						/>
					</div>
					<p className="text-xs font-medium text-muted-foreground">
						Showing {filteredProjects.length} of {projects.length} boards
					</p>
				</div>

				{/* Boards Grid */}
				{isLoading ? (
					<div className="flex items-center justify-center rounded-2xl border border-border bg-card py-16">
						<Loader2 className="h-7 w-7 animate-spin text-[#7a5357]" />
					</div>
				) : filteredProjects.length === 0 ? (
					<div className="rounded-2xl border-2 border-dashed border-border bg-card p-10 text-center">
						<div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#7a5357]/15 text-[#7a5357] dark:bg-[#7a5357]/25 dark:text-[#e3b8bc]">
							<FolderKanban className="h-6 w-6" />
						</div>
						<h3 className="font-heading mt-4 text-lg font-semibold">
							{projects.length === 0
								? "No project boards created yet"
								: "No boards match your search"}
						</h3>
						<p className="mt-1 text-sm text-muted-foreground">
							{projects.length === 0 && isAdmin
								? "Create your first board to get default To Do, In Progress, In Review, and Done columns."
								: "Try clearing the search input or ask a workspace admin to create a board."}
						</p>
						{projects.length === 0 && isAdmin && (
							<Button
								onClick={() => setCreateOpen(true)}
								className="mt-5 rounded-xl bg-[#7a5357] text-white hover:bg-[#664347]"
							>
								<Plus className="mr-2 h-4 w-4" />
								Create First Project
							</Button>
						)}
					</div>
				) : (
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
						{filteredProjects.map((proj) => (
							<div
								key={proj.id}
								className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 shadow-2xs transition-all hover:border-[#7a5357]/50"
							>
								<div>
									<div className="flex items-start justify-between gap-3">
										<div className="min-w-0">
											<div className="flex items-center gap-2">
												<span className="rounded-md bg-[#7a5357]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#7a5357] dark:bg-[#7a5357]/30 dark:text-[#e3b8bc]">
													{proj.key}
												</span>
												<span className="text-xs text-muted-foreground">
													{proj.issueSeq} tasks created
												</span>
											</div>
											<h2 className="font-heading mt-2 truncate text-lg font-bold">
												{proj.name}
											</h2>
										</div>

										{isAdmin && (
											<button
												type="button"
												onClick={() => {
													if (
														window.confirm(
															`Delete project "${proj.name}" and all its tasks?`,
														)
													) {
														deleteProject.mutate(proj.id);
													}
												}}
												disabled={deleteProject.isPending}
												title="Delete project"
												className="rounded-lg p-1.5 text-muted-foreground transition hover:bg-rose-500/10 hover:text-rose-500"
											>
												<Trash2 className="h-4 w-4" />
											</button>
										)}
									</div>

									<p className="mt-2 line-clamp-2 min-h-[2.5rem] text-sm text-muted-foreground">
										{proj.description ||
											"Configurable multi-column Kanban workflow board."}
									</p>

									{/* Column Preview Pills */}
									<div className="mt-4 flex flex-wrap gap-1.5">
										{proj.columns.map((col) => (
											<span
												key={col.id}
												className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-muted/50 px-2 py-0.5 text-[11px] font-medium"
											>
												<span
													className="h-2 w-2 rounded-full"
													style={{ backgroundColor: col.color || "#7a5357" }}
												/>
												{col.name}
											</span>
										))}
									</div>
								</div>

								<div className="mt-5 flex items-center justify-between border-t border-border pt-4">
									<span className="text-xs text-muted-foreground">
										{proj.columns.length} workflow columns
									</span>
									<Link
										href={`/dashboard/workspaces/${workspaceId}/projects/${proj.id}`}
										className="inline-flex h-9 items-center rounded-xl bg-[#7a5357] px-3.5 text-xs font-semibold text-white transition hover:bg-[#664347]"
									>
										Open Board
										<ArrowRight className="ml-1.5 h-3.5 w-3.5" />
									</Link>
								</div>
							</div>
						))}
					</div>
				)}
			</div>

			{/* Create Project Modal */}
			<Dialog open={createOpen} onOpenChange={setCreateOpen}>
				<DialogContent className="sm:max-w-md">
					<DialogHeader>
						<DialogTitle className="font-heading">
							Create Project Board
						</DialogTitle>
						<DialogDescription>
							Creates a board with default To Do, In Progress, In Review, and
							Done columns.
						</DialogDescription>
					</DialogHeader>

					<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="proj-name">Project Name</Label>
							<Input
								id="proj-name"
								placeholder="SprintDesk Web App"
								{...register("name")}
							/>
							{errors.name && (
								<p className="text-xs text-rose-500">{errors.name.message}</p>
							)}
						</div>

						<div className="space-y-2">
							<Label htmlFor="proj-key">Project Key (2-6 chars)</Label>
							<Input
								id="proj-key"
								placeholder="WEB"
								className="font-mono uppercase"
								maxLength={6}
								{...register("key")}
							/>
							{errors.key && (
								<p className="text-xs text-rose-500">{errors.key.message}</p>
							)}
						</div>

						<div className="space-y-2">
							<Label htmlFor="proj-desc">Description (optional)</Label>
							<Input
								id="proj-desc"
								placeholder="Customer-facing web dashboard tasks"
								{...register("description")}
							/>
						</div>

						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => setCreateOpen(false)}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								disabled={createProject.isPending}
								className="bg-[#7a5357] text-white hover:bg-[#664347]"
							>
								{createProject.isPending ? (
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								) : null}
								Create Board
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</DashboardShell>
	);
}
