"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Calendar, GripVertical } from "lucide-react";
import type { ITask, TaskPriority } from "@/types";

const priorityBadgeClass: Record<TaskPriority, string> = {
	URGENT:
		"bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300 border-rose-200 dark:border-rose-500/30",
	HIGH: "bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border-amber-200 dark:border-amber-500/30",
	MEDIUM:
		"bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 border-sky-200 dark:border-sky-500/30",
	LOW: "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300 border-slate-200 dark:border-slate-500/30",
};

interface KanbanCardProps {
	task: ITask;
	onOpen: (taskId: string) => void;
	isDragOverlay?: boolean;
}

export function KanbanCard({ task, onOpen, isDragOverlay }: KanbanCardProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({
		id: task.id,
		data: { type: "task", task },
	});

	const style = {
		transform: CSS.Translate.toString(transform),
		transition,
	};

	const isOverdue =
		task.dueDate !== null &&
		task.column.category !== "DONE" &&
		new Date(task.dueDate) < new Date();

	return (
		<div
			ref={setNodeRef}
			style={style}
			{...attributes}
			{...listeners}
			onClick={() => onOpen(task.id)}
			className={`group cursor-grab rounded-xl border bg-card p-3.5 shadow-2xs transition-all hover:border-[#7a5357]/60 active:cursor-grabbing ${
				isDragging ? "opacity-40 ring-2 ring-[#7a5357]" : "border-border"
			} ${isDragOverlay ? "rotate-1 shadow-xl ring-2 ring-[#7a5357]" : ""}`}
		>
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-1.5">
					<span className="rounded p-0.5 text-muted-foreground/60 transition group-hover:text-foreground">
						<GripVertical className="h-3.5 w-3.5" />
					</span>
					<span className="font-mono text-[11px] font-semibold text-muted-foreground">
						{task.key}
					</span>
				</div>

				<span
					className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${priorityBadgeClass[task.priority]}`}
				>
					{task.priority}
				</span>
			</div>

			<h4 className="font-heading mt-2 line-clamp-2 text-sm font-semibold leading-snug text-foreground">
				{task.title}
			</h4>

			<div className="mt-3 flex items-center justify-between gap-2 pt-1 text-[11px]">
				{task.dueDate ? (
					<span
						className={`inline-flex items-center gap-1 font-medium ${
							isOverdue
								? "text-rose-600 dark:text-rose-400"
								: "text-muted-foreground"
						}`}
					>
						<Calendar className="h-3 w-3" />
						{new Date(task.dueDate).toLocaleDateString("en-US", {
							month: "short",
							day: "numeric",
						})}
					</span>
				) : (
					<span className="text-muted-foreground/60">No due date</span>
				)}

				{task.assignee ? (
					<span
						title={task.assignee.name}
						className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7a5357] text-[10px] font-bold text-white"
					>
						{task.assignee.name.charAt(0).toUpperCase()}
					</span>
				) : (
					<span className="rounded-full border border-dashed border-border px-1.5 py-0.5 text-[10px] text-muted-foreground">
						Unassigned
					</span>
				)}
			</div>
		</div>
	);
}
