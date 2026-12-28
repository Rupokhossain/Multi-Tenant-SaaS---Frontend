"use client";

import {
	DndContext,
	type DragEndEvent,
	DragOverlay,
	type DragStartEvent,
	PointerSensor,
	closestCorners,
	useDroppable,
	useSensor,
	useSensors,
} from "@dnd-kit/core";
import {
	SortableContext,
	verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
	ArrowLeft,
	Columns3,
	Download,
	Filter,
	Loader2,
	Plus,
	Search,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { ColumnManagerModal } from "@/components/kanban/ColumnManagerModal";
import { KanbanCard } from "@/components/kanban/KanbanCard";
import { TaskDrawer } from "@/components/kanban/TaskDrawer";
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
	type IProjectTasksResponse,
	downloadProjectTasksCsv,
	useCreateTask,
	useMoveTask,
	useProject,
	useProjectTasks,
	useWorkspaceMembers,
} from "@/features/projects/useProjectQueries";
import { api, getApiErrorMessage } from "@/lib/api";
import { useTenantStore } from "@/store/useTenantStore";
import type {
	IApiResponse,
	ITask,
	IWorkflowColumn,
	IWorkspace,
	TaskPriority,
} from "@/types";

function KanbanColumnContainer({
	column,
	tasks,
	canEdit,
	onAddTask,
	onOpenTask,
}: {
	column: IWorkflowColumn;
	tasks: ITask[];
	canEdit: boolean;
	onAddTask: (columnId: string) => void;
	onOpenTask: (taskId: string) => void;
}) {
	const { setNodeRef, isOver } = useDroppable({
		id: column.id,
		data: { type: "column", column },
	});

	return (
		<div
			ref={setNodeRef}
			className={`flex max-h-[calc(100vh-17rem)] w-[310px] shrink-0 flex-col rounded-2xl border bg-muted/40 p-3 transition-colors dark:bg-[#131724]/80 ${
				isOver ? "border-[#7a5357] bg-[#7a5357]/5" : "border-border"
			}`}
		>
			{/* Column Header */}
			<div className="mb-3 flex items-center justify-between px-1">
				<div className="flex items-center gap-2">
					<span
						className="h-2.5 w-2.5 rounded-full"
						style={{ backgroundColor: column.color || "#7a5357" }}
					/>
					<h3 className="font-heading text-sm font-bold tracking-tight">
						{column.name}
					</h3>
					<span className="rounded-full bg-card px-2 py-0.5 font-mono text-[11px] font-semibold text-muted-foreground shadow-2xs">
						{tasks.length}
					</span>
				</div>
				{canEdit && (
					<button
						type="button"
						onClick={() => onAddTask(column.id)}
						className="rounded-lg p-1 text-muted-foreground transition hover:bg-card hover:text-foreground"
						title={`Add task in ${column.name}`}
					>
						<Plus className="h-4 w-4" />
					</button>
				)}
			</div>

			{/* Task Cards */}
			<div className="flex-1 space-y-2.5 overflow-y-auto pr-0.5">
				<SortableContext
					items={tasks.map((t) => t.id)}
					strategy={verticalListSortingStrategy}
				>
					{tasks.length === 0 ? (
						<div className="rounded-xl border border-dashed border-border/80 px-3 py-8 text-center text-xs text-muted-foreground">
							Drop tasks here
						</div>
					) : (
						tasks.map((task) => (
							<KanbanCard key={task.id} task={task} onOpen={onOpenTask} />
						))
					)}
				</SortableContext>
			</div>

			{canEdit && (
				<button
					type="button"
					onClick={() => onAddTask(column.id)}
					className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-2 text-xs font-medium text-muted-foreground transition hover:border-[#7a5357]/60 hover:bg-card hover:text-foreground"
				>
					<Plus className="h-3.5 w-3.5" />
					Add Task
				</button>
			)}
		</div>
	);
}

export default function ProjectKanbanBoardPage() {
	const { workspaceId, projectId } = useParams<{
		workspaceId: string;
		projectId: string;
	}>();
	const queryClient = useQueryClient();
	const setActiveWorkspaceId = useTenantStore((s) => s.setActiveWorkspaceId);

	useEffect(() => {
		if (workspaceId) {
			setActiveWorkspaceId(workspaceId);
		}
	}, [workspaceId, setActiveWorkspaceId]);

	const [searchTerm, setSearchTerm] = useState("");
	const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "">("");
	const [assigneeFilter, setAssigneeFilter] = useState("");
	const [overdueOnly, setOverdueOnly] = useState(false);

	const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
	const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
	const [columnsModalOpen, setColumnsModalOpen] = useState(false);
	const [createTaskOpen, setCreateTaskOpen] = useState(false);
	const [exportingCsv, setExportingCsv] = useState(false);

	// New Task Modal fields
	const [newTitle, setNewTitle] = useState("");
	const [newDesc, setNewDesc] = useState("");
	const [newPriority, setNewPriority] = useState<TaskPriority>("MEDIUM");
	const [newColumnId, setNewColumnId] = useState("");
	const [newAssigneeId, setNewAssigneeId] = useState("");
	const [newDueDate, setNewDueDate] = useState("");

	const filters = useMemo(
		() => ({
			searchTerm,
			priority: priorityFilter,
			assigneeId: assigneeFilter,
			overdue: overdueOnly,
		}),
		[searchTerm, priorityFilter, assigneeFilter, overdueOnly],
	);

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

	const { data: project, isLoading: projectLoading } = useProject(projectId);
	const { data: members = [] } = useWorkspaceMembers(workspaceId);
	const { data: taskData, isLoading: tasksLoading } = useProjectTasks(
		projectId,
		filters,
	);

	const createTask = useCreateTask(projectId, workspaceId);
	const moveTask = useMoveTask(projectId, workspaceId);

	const myRole = workspace?.myRole;
	const isAdmin = myRole === "ADMIN";
	const canEdit = myRole === "ADMIN" || myRole === "MEMBER";

	const columns = useMemo(
		() =>
			[...(project?.columns ?? [])].sort((a, b) => a.position - b.position),
		[project],
	);

	const tasks = taskData?.tasks ?? [];

	const tasksByColumn = useMemo(() => {
		const map: Record<string, ITask[]> = {};
		for (const col of columns) {
			map[col.id] = [];
		}
		for (const task of tasks) {
			if (!map[task.columnId]) map[task.columnId] = [];
			map[task.columnId].push(task);
		}
		for (const colId of Object.keys(map)) {
			map[colId].sort((a, b) => a.position - b.position);
		}
		return map;
	}, [columns, tasks]);

	const activeDragTask = useMemo(
		() => tasks.find((t) => t.id === activeTaskId) ?? null,
		[tasks, activeTaskId],
	);

	const sensors = useSensors(
		useSensor(PointerSensor, {
			activationConstraint: { distance: 6 },
		}),
	);

	const openCreateTask = (defaultColumnId?: string) => {
		setNewColumnId(defaultColumnId || columns[0]?.id || "");
		setCreateTaskOpen(true);
	};

	const handleCreateTask = (e: React.FormEvent) => {
		e.preventDefault();
		if (!newTitle.trim()) return;
		createTask.mutate(
			{
				title: newTitle.trim(),
				description: newDesc.trim() || undefined,
				columnId: newColumnId || undefined,
				priority: newPriority,
				assigneeId: newAssigneeId || undefined,
				dueDate: newDueDate ? new Date(newDueDate).toISOString() : undefined,
			},
			{
				onSuccess: () => {
					setNewTitle("");
					setNewDesc("");
					setNewPriority("MEDIUM");
					setNewAssigneeId("");
					setNewDueDate("");
					setCreateTaskOpen(false);
				},
			},
		);
	};

	const handleDragStart = (event: DragStartEvent) => {
		if (!canEdit) return;
		setActiveTaskId(String(event.active.id));
	};

	const handleDragEnd = (event: DragEndEvent) => {
		setActiveTaskId(null);
		if (!canEdit) return;

		const { active, over } = event;
		if (!over) return;

		const draggedTask = tasks.find((t) => t.id === String(active.id));
		if (!draggedTask) return;

		const overData = over.data.current;
		let targetColumnId = draggedTask.columnId;
		let targetPosition = 0;

		if (overData?.type === "column") {
			targetColumnId = String(over.id);
			targetPosition = (tasksByColumn[targetColumnId] ?? []).filter(
				(t) => t.id !== draggedTask.id,
			).length;
		} else if (overData?.type === "task") {
			const overTask = overData.task as ITask;
			targetColumnId = overTask.columnId;
			const targetList = (tasksByColumn[targetColumnId] ?? []).filter(
				(t) => t.id !== draggedTask.id,
			);
			const overIdx = targetList.findIndex((t) => t.id === overTask.id);
			targetPosition = overIdx >= 0 ? overIdx : targetList.length;
		} else {
			return;
		}

		if (
			targetColumnId === draggedTask.columnId &&
			targetPosition === draggedTask.position
		) {
			return;
		}

		// Optimistic cache update for smooth zero-flicker move
		const queryKey = ["project-tasks", projectId, filters];
		const previous = queryClient.getQueryData<IProjectTasksResponse>(queryKey);
		const targetCol = columns.find((c) => c.id === targetColumnId);

		if (previous && targetCol) {
			const nextTasks = previous.tasks.map((t) =>
				t.id === draggedTask.id
					? {
							...t,
							columnId: targetColumnId,
							position: targetPosition,
							column: targetCol,
						}
					: t,
			);
			queryClient.setQueryData<IProjectTasksResponse>(queryKey, {
				...previous,
				tasks: nextTasks,
			});
		}

		moveTask.mutate({
			taskId: draggedTask.id,
			targetColumnId,
			position: targetPosition,
		});
	};

	const handleExportCsv = async () => {
		if (!project) return;
		setExportingCsv(true);
		try {
			await downloadProjectTasksCsv(project.id, project.key, filters);
			toast.success("CSV exported successfully");
		} catch (err) {
			toast.error(getApiErrorMessage(err, "Failed to export CSV"));
		} finally {
			setExportingCsv(false);
		}
	};

	return (
		<DashboardShell>
			<div className="space-y-4">
				{/* Board Header */}
				<div className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:p-5">
					<div className="min-w-0">
						<Link
							href={`/dashboard/workspaces/${workspaceId}/projects`}
							className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
						>
							<ArrowLeft className="h-3.5 w-3.5" />
							All Project Boards
						</Link>
						<div className="mt-1.5 flex flex-wrap items-center gap-2.5">
							<h1 className="font-heading truncate text-xl font-bold tracking-tight sm:text-2xl">
								{project?.name ?? "Loading board..."}
							</h1>
							{project && (
								<span className="rounded-md bg-[#7a5357]/15 px-2.5 py-0.5 font-mono text-xs font-bold text-[#7a5357] dark:bg-[#7a5357]/30 dark:text-[#e3b8bc]">
									{project.key}
								</span>
							)}
						</div>
					</div>

					<div className="flex flex-wrap items-center gap-2">
						<Button
							type="button"
							variant="outline"
							onClick={handleExportCsv}
							disabled={exportingCsv || !project}
							className="h-9 rounded-xl text-xs font-medium"
						>
							{exportingCsv ? (
								<Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
							) : (
								<Download className="mr-1.5 h-3.5 w-3.5" />
							)}
							Export CSV
						</Button>

						{isAdmin && (
							<Button
								type="button"
								variant="outline"
								onClick={() => setColumnsModalOpen(true)}
								className="h-9 rounded-xl text-xs font-medium"
							>
								<Columns3 className="mr-1.5 h-3.5 w-3.5" />
								Columns
							</Button>
						)}

						{canEdit && (
							<Button
								type="button"
								onClick={() => openCreateTask()}
								className="h-9 rounded-xl bg-[#7a5357] px-3.5 text-xs font-semibold text-white hover:bg-[#664347]"
							>
								<Plus className="mr-1.5 h-3.5 w-3.5" />
								New Task
							</Button>
						)}
					</div>
				</div>

				{/* Filter Bar */}
				<div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-border bg-card p-3">
					<div className="relative min-w-[200px] flex-1">
						<Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder="Filter tasks by title or key..."
							className="h-9 rounded-xl pl-9 text-xs"
						/>
					</div>

					<div className="flex items-center gap-1.5 text-xs text-muted-foreground">
						<Filter className="h-3.5 w-3.5" />
					</div>

					<select
						value={priorityFilter}
						onChange={(e) =>
							setPriorityFilter(e.target.value as TaskPriority | "")
						}
						className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
					>
						<option value="">All Priorities</option>
						<option value="URGENT">URGENT</option>
						<option value="HIGH">HIGH</option>
						<option value="MEDIUM">MEDIUM</option>
						<option value="LOW">LOW</option>
					</select>

					<select
						value={assigneeFilter}
						onChange={(e) => setAssigneeFilter(e.target.value)}
						className="h-9 rounded-xl border border-input bg-background px-3 text-xs text-foreground"
					>
						<option value="">All Assignees</option>
						{members.map((m) => (
							<option key={m.userId} value={m.userId}>
								{m.user.name}
							</option>
						))}
					</select>

					<button
						type="button"
						onClick={() => setOverdueOnly((p) => !p)}
						className={`h-9 rounded-xl border px-3 text-xs font-medium transition ${
							overdueOnly
								? "border-rose-400 bg-rose-50 text-rose-700 dark:border-rose-500/50 dark:bg-rose-500/15 dark:text-rose-300"
								: "border-border bg-background text-muted-foreground hover:text-foreground"
						}`}
					>
						Overdue Only
					</button>
				</div>

				{/* Kanban Board Columns */}
				{projectLoading || tasksLoading ? (
					<div className="flex items-center justify-center rounded-2xl border border-border bg-card py-24">
						<Loader2 className="h-7 w-7 animate-spin text-[#7a5357]" />
					</div>
				) : (
					<DndContext
						sensors={sensors}
						collisionDetection={closestCorners}
						onDragStart={handleDragStart}
						onDragEnd={handleDragEnd}
					>
						<div className="flex gap-4 overflow-x-auto pb-4">
							{columns.map((column) => (
								<KanbanColumnContainer
									key={column.id}
									column={column}
									tasks={tasksByColumn[column.id] ?? []}
									canEdit={canEdit}
									onAddTask={(colId) => openCreateTask(colId)}
									onOpenTask={(tId) => setSelectedTaskId(tId)}
								/>
							))}
						</div>

						<DragOverlay>
							{activeDragTask ? (
								<div className="w-[290px]">
									<KanbanCard
										task={activeDragTask}
										onOpen={() => {}}
										isDragOverlay
									/>
								</div>
							) : null}
						</DragOverlay>
					</DndContext>
				)}
			</div>

			{/* Task Slide-Over Drawer */}
			<TaskDrawer
				taskId={selectedTaskId}
				projectId={projectId}
				workspaceId={workspaceId}
				columns={columns}
				members={members}
				myRole={myRole}
				onClose={() => setSelectedTaskId(null)}
			/>

			{/* Column Configurator Modal */}
			{project && (
				<ColumnManagerModal
					open={columnsModalOpen}
					onOpenChange={setColumnsModalOpen}
					projectId={project.id}
					columns={columns}
				/>
			)}

			{/* Create Task Modal */}
			<Dialog open={createTaskOpen} onOpenChange={setCreateTaskOpen}>
				<DialogContent className="sm:max-w-lg">
					<DialogHeader>
						<DialogTitle className="font-heading">Create New Task</DialogTitle>
						<DialogDescription>
							Issue key will be generated automatically for {project?.key}.
						</DialogDescription>
					</DialogHeader>

					<form onSubmit={handleCreateTask} className="space-y-4">
						<div className="space-y-1.5">
							<Label htmlFor="new-task-title">Title</Label>
							<Input
								id="new-task-title"
								value={newTitle}
								onChange={(e) => setNewTitle(e.target.value)}
								placeholder="Implement Stripe webhook verification"
								required
							/>
						</div>

						<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
							<div className="space-y-1.5">
								<Label htmlFor="new-task-col">Column</Label>
								<select
									id="new-task-col"
									value={newColumnId}
									onChange={(e) => setNewColumnId(e.target.value)}
									className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
								>
									{columns.map((c) => (
										<option key={c.id} value={c.id}>
											{c.name}
										</option>
									))}
								</select>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="new-task-priority">Priority</Label>
								<select
									id="new-task-priority"
									value={newPriority}
									onChange={(e) =>
										setNewPriority(e.target.value as TaskPriority)
									}
									className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
								>
									<option value="LOW">LOW</option>
									<option value="MEDIUM">MEDIUM</option>
									<option value="HIGH">HIGH</option>
									<option value="URGENT">URGENT</option>
								</select>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="new-task-assignee">Assignee</Label>
								<select
									id="new-task-assignee"
									value={newAssigneeId}
									onChange={(e) => setNewAssigneeId(e.target.value)}
									className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground"
								>
									<option value="">Unassigned</option>
									{members.map((m) => (
										<option key={m.userId} value={m.userId}>
											{m.user.name}
										</option>
									))}
								</select>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="new-task-due">Due Date</Label>
								<Input
									id="new-task-due"
									type="date"
									value={newDueDate}
									onChange={(e) => setNewDueDate(e.target.value)}
								/>
							</div>
						</div>

						<div className="space-y-1.5">
							<Label htmlFor="new-task-desc">Description</Label>
							<textarea
								id="new-task-desc"
								rows={3}
								value={newDesc}
								onChange={(e) => setNewDesc(e.target.value)}
								placeholder="Details, links, or checklist..."
								className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
							/>
						</div>

						<DialogFooter>
							<Button
								type="button"
								variant="outline"
								onClick={() => setCreateTaskOpen(false)}
							>
								Cancel
							</Button>
							<Button
								type="submit"
								disabled={createTask.isPending || !newTitle.trim()}
								className="bg-[#7a5357] text-white hover:bg-[#664347]"
							>
								{createTask.isPending ? (
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								) : null}
								Create Task
							</Button>
						</DialogFooter>
					</form>
				</DialogContent>
			</Dialog>
		</DashboardShell>
	);
}
