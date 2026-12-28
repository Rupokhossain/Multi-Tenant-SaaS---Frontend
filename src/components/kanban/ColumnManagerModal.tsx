"use client";

import { ArrowLeft, ArrowRight, Loader2, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	useCreateColumn,
	useDeleteColumn,
	useReorderColumns,
} from "@/features/projects/useProjectQueries";
import type { ColumnCategory, IWorkflowColumn } from "@/types";

interface ColumnManagerModalProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	projectId: string;
	columns: IWorkflowColumn[];
}

export function ColumnManagerModal({
	open,
	onOpenChange,
	projectId,
	columns,
}: ColumnManagerModalProps) {
	const [name, setName] = useState("");
	const [category, setCategory] = useState<ColumnCategory>("IN_PROGRESS");
	const [color, setColor] = useState("#7a5357");

	const createColumn = useCreateColumn(projectId);
	const reorderColumns = useReorderColumns(projectId);
	const deleteColumn = useDeleteColumn(projectId);

	const handleAdd = (e: React.FormEvent) => {
		e.preventDefault();
		if (!name.trim()) return;
		createColumn.mutate(
			{ name: name.trim(), category, color },
			{
				onSuccess: () => {
					setName("");
				},
			},
		);
	};

	const moveColumn = (index: number, direction: -1 | 1) => {
		const target = index + direction;
		if (target < 0 || target >= columns.length) return;
		const next = [...columns];
		const [item] = next.splice(index, 1);
		next.splice(target, 0, item);
		reorderColumns.mutate(next.map((c) => c.id));
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle className="font-heading">
						Configure Workflow Columns
					</DialogTitle>
					<DialogDescription>
						Reorder columns, add new workflow stages, or remove unused empty
						columns.
					</DialogDescription>
				</DialogHeader>

				{/* Existing Columns */}
				<div className="max-h-60 space-y-2 overflow-y-auto pr-1">
					{columns.map((col, idx) => (
						<div
							key={col.id}
							className="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/30 px-3 py-2.5"
						>
							<div className="flex min-w-0 items-center gap-2.5">
								<span
									className="h-3 w-3 shrink-0 rounded-full"
									style={{ backgroundColor: col.color || "#7a5357" }}
								/>
								<span className="truncate text-sm font-semibold">
									{col.name}
								</span>
								<span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
									{col.category}
								</span>
							</div>

							<div className="flex shrink-0 items-center gap-1">
								<button
									type="button"
									disabled={idx === 0 || reorderColumns.isPending}
									onClick={() => moveColumn(idx, -1)}
									className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
									title="Move left"
								>
									<ArrowLeft className="h-3.5 w-3.5" />
								</button>
								<button
									type="button"
									disabled={
										idx === columns.length - 1 || reorderColumns.isPending
									}
									onClick={() => moveColumn(idx, 1)}
									className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted disabled:opacity-30"
									title="Move right"
								>
									<ArrowRight className="h-3.5 w-3.5" />
								</button>
								<button
									type="button"
									disabled={columns.length <= 1 || deleteColumn.isPending}
									onClick={() => {
										if (
											window.confirm(
												`Delete column "${col.name}"? (Must contain 0 tasks)`,
											)
										) {
											deleteColumn.mutate(col.id);
										}
									}}
									className="rounded-lg p-1.5 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500 disabled:opacity-30"
									title="Delete empty column"
								>
									<Trash2 className="h-3.5 w-3.5" />
								</button>
							</div>
						</div>
					))}
				</div>

				{/* Add New Column Form */}
				<form
					onSubmit={handleAdd}
					className="space-y-3 border-t border-border pt-4"
				>
					<p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
						Add Workflow Stage
					</p>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
						<div className="space-y-1 sm:col-span-5">
							<Label htmlFor="col-name" className="text-xs">
								Column Name
							</Label>
							<Input
								id="col-name"
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="QA Testing"
								className="h-9"
							/>
						</div>
						<div className="space-y-1 sm:col-span-4">
							<Label htmlFor="col-cat" className="text-xs">
								Category
							</Label>
							<select
								id="col-cat"
								value={category}
								onChange={(e) => setCategory(e.target.value as ColumnCategory)}
								className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs text-foreground"
							>
								<option value="TODO">TODO</option>
								<option value="IN_PROGRESS">IN_PROGRESS</option>
								<option value="DONE">DONE</option>
							</select>
						</div>
						<div className="space-y-1 sm:col-span-3">
							<Label htmlFor="col-color" className="text-xs">
								Accent
							</Label>
							<Input
								id="col-color"
								type="color"
								value={color}
								onChange={(e) => setColor(e.target.value)}
								className="h-9 p-1"
							/>
						</div>
					</div>
					<div className="flex justify-end">
						<Button
							type="submit"
							disabled={createColumn.isPending || !name.trim()}
							className="h-9 rounded-xl bg-[#7a5357] px-4 text-xs font-semibold text-white hover:bg-[#664347]"
						>
							{createColumn.isPending ? (
								<Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
							) : (
								<Plus className="mr-1.5 h-3.5 w-3.5" />
							)}
							Add Column
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
