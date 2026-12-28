"use client";

import {
	Activity,
	Calendar,
	ExternalLink,
	FileText,
	Loader2,
	MessageSquare,
	Paperclip,
	Send,
	Trash2,
	Upload,
	X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	useAddTaskComment,
	useDeleteTask,
	useDeleteTaskAttachment,
	useDeleteTaskComment,
	useMoveTask,
	useTaskAttachments,
	useTaskComments,
	useTaskDetail,
	useUpdateTask,
	useUploadTaskAttachment,
} from "@/features/projects/useProjectQueries";
import { useAuthStore } from "@/store/useAuthStore";
import type {
	IWorkflowColumn,
	IWorkspaceMemberRow,
	TaskPriority,
	WorkspaceRole,
} from "@/types";

interface TaskDrawerProps {
	taskId: string | null;
	projectId: string;
	workspaceId: string;
	columns: IWorkflowColumn[];
	members: IWorkspaceMemberRow[];
	myRole?: WorkspaceRole;
	onClose: () => void;
}

const PRIORITY_OPTIONS: TaskPriority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];

export function TaskDrawer({
	taskId,
	projectId,
	workspaceId,
	columns,
	members,
	myRole,
	onClose,
}: TaskDrawerProps) {
	const currentUser = useAuthStore((s) => s.user);
	const fileInputRef = useRef<HTMLInputElement | null>(null);

	const { data: task, isLoading } = useTaskDetail(taskId);
	const { data: comments = [] } = useTaskComments(taskId);
	const { data: attachments = [] } = useTaskAttachments(taskId);

	const updateTask = useUpdateTask(projectId, workspaceId);
	const moveTask = useMoveTask(projectId, workspaceId);
	const deleteTask = useDeleteTask(projectId, workspaceId);
	const addComment = useAddTaskComment(taskId || "");
	const deleteComment = useDeleteTaskComment(taskId || "");
	const uploadAttachment = useUploadTaskAttachment(taskId || "");
	const deleteAttachment = useDeleteTaskAttachment(taskId || "");

	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [priority, setPriority] = useState<TaskPriority>("MEDIUM");
	const [assigneeId, setAssigneeId] = useState("");
	const [dueDate, setDueDate] = useState("");
	const [commentBody, setCommentBody] = useState("");
	const [activeTab, setActiveTab] = useState<
		"comments" | "attachments" | "activity"
	>("comments");

	useEffect(() => {
		if (task) {
			setTitle(task.title);
			setDescription(task.description ?? "");
			setPriority(task.priority);
			setAssigneeId(task.assigneeId ?? "");
			setDueDate(task.dueDate ? task.dueDate.slice(0, 10) : "");
		}
	}, [task]);

	if (!taskId) return null;

	const canEdit = myRole === "ADMIN" || myRole === "MEMBER";

	const handleSaveDetails = (e: React.FormEvent) => {
		e.preventDefault();
		if (!task || !title.trim()) return;
		updateTask.mutate({
			taskId: task.id,
			payload: {
				title: title.trim(),
				description: description.trim() ? description.trim() : null,
				priority,
				assigneeId: assigneeId || null,
				dueDate: dueDate ? new Date(dueDate).toISOString() : null,
			},
		});
	};

	const handleAddComment = (e: React.FormEvent) => {
		e.preventDefault();
		if (!commentBody.trim()) return;
		addComment.mutate(commentBody.trim(), {
			onSuccess: () => setCommentBody(""),
		});
	};

	const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		uploadAttachment.mutate(file);
		e.target.value = "";
	};

	const formatFileSize = (bytes: number) => {
		if (bytes < 1024) return `${bytes} B`;
		if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
		return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
	};

	return (
		<div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]">
			<div className="flex h-full w-full max-w-2xl flex-col border-l border-border bg-card shadow-2xl">
				{/* Drawer Header */}
				<div className="flex items-center justify-between border-b border-border px-5 py-4">
					<div className="flex items-center gap-2.5">
						<span className="rounded-md bg-[#7a5357]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#7a5357] dark:bg-[#7a5357]/30 dark:text-[#e3b8bc]">
							{task?.key ?? "TASK"}
						</span>
						{task && (
							<span className="text-xs text-muted-foreground">
								Reported by {task.reporter.name}
							</span>
						)}
					</div>
					<div className="flex items-center gap-2">
						{task && canEdit && (
							<button
								type="button"
								onClick={() => {
									if (window.confirm(`Delete task ${task.key}?`)) {
										deleteTask.mutate(task.id, { onSuccess: onClose });
									}
								}}
								disabled={deleteTask.isPending}
								className="rounded-lg p-2 text-muted-foreground transition hover:bg-rose-500/10 hover:text-rose-500"
								title="Delete task"
							>
								<Trash2 className="h-4 w-4" />
							</button>
						)}
						<button
							type="button"
							onClick={onClose}
							className="rounded-lg p-2 text-muted-foreground transition hover:bg-muted hover:text-foreground"
							aria-label="Close task drawer"
						>
							<X className="h-4 w-4" />
						</button>
					</div>
				</div>

				{/* Drawer Body */}
				<div className="flex-1 overflow-y-auto p-5 sm:p-6">
					{isLoading || !task ? (
						<div className="flex items-center justify-center py-20">
							<Loader2 className="h-7 w-7 animate-spin text-[#7a5357]" />
						</div>
					) : (
						<div className="space-y-6">
							{/* Editable Metadata Form */}
							<form onSubmit={handleSaveDetails} className="space-y-4">
								<div className="space-y-1.5">
									<Label htmlFor="task-title">Title</Label>
									<Input
										id="task-title"
										value={title}
										onChange={(e) => setTitle(e.target.value)}
										disabled={!canEdit}
										className="font-heading text-base font-semibold"
									/>
								</div>

								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									<div className="space-y-1.5">
										<Label htmlFor="task-col">Workflow Column</Label>
										<select
											id="task-col"
											value={task.columnId}
											disabled={!canEdit || moveTask.isPending}
											onChange={(e) =>
												moveTask.mutate({
													taskId: task.id,
													targetColumnId: e.target.value,
													position: 0,
												})
											}
											className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
										>
											{columns.map((col) => (
												<option key={col.id} value={col.id}>
													{col.name}
												</option>
											))}
										</select>
									</div>

									<div className="space-y-1.5">
										<Label htmlFor="task-priority">Priority</Label>
										<select
											id="task-priority"
											value={priority}
											disabled={!canEdit}
											onChange={(e) =>
												setPriority(e.target.value as TaskPriority)
											}
											className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
										>
											{PRIORITY_OPTIONS.map((p) => (
												<option key={p} value={p}>
													{p}
												</option>
											))}
										</select>
									</div>

									<div className="space-y-1.5">
										<Label htmlFor="task-assignee">Assignee</Label>
										<select
											id="task-assignee"
											value={assigneeId}
											disabled={!canEdit}
											onChange={(e) => setAssigneeId(e.target.value)}
											className="flex h-10 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
										>
											<option value="">Unassigned</option>
											{members.map((m) => (
												<option key={m.userId} value={m.userId}>
													{m.user.name} ({m.role})
												</option>
											))}
										</select>
									</div>

									<div className="space-y-1.5">
										<Label htmlFor="task-due" className="flex items-center gap-1.5">
											<Calendar className="h-3.5 w-3.5" />
											Due Date
										</Label>
										<Input
											id="task-due"
											type="date"
											value={dueDate}
											disabled={!canEdit}
											onChange={(e) => setDueDate(e.target.value)}
										/>
									</div>
								</div>

								<div className="space-y-1.5">
									<Label htmlFor="task-desc">Description</Label>
									<textarea
										id="task-desc"
										rows={4}
										value={description}
										disabled={!canEdit}
										onChange={(e) => setDescription(e.target.value)}
										placeholder="Add acceptance criteria, steps, or notes..."
										className="w-full rounded-xl border border-input bg-background p-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
									/>
								</div>

								{canEdit && (
									<div className="flex justify-end">
										<Button
											type="submit"
											disabled={updateTask.isPending}
											className="h-9 rounded-xl bg-[#7a5357] px-4 text-xs font-semibold text-white hover:bg-[#664347]"
										>
											{updateTask.isPending ? (
												<Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
											) : null}
											Save Changes
										</Button>
									</div>
								)}
							</form>

							{/* Collaboration Tabs */}
							<div className="border-t border-border pt-5">
								<div className="mb-4 flex gap-1.5 rounded-xl border border-border bg-muted/40 p-1">
									<button
										type="button"
										onClick={() => setActiveTab("comments")}
										className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
											activeTab === "comments"
												? "bg-card text-foreground shadow-2xs"
												: "text-muted-foreground hover:text-foreground"
										}`}
									>
										<MessageSquare className="h-3.5 w-3.5" />
										Comments ({comments.length})
									</button>
									<button
										type="button"
										onClick={() => setActiveTab("attachments")}
										className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
											activeTab === "attachments"
												? "bg-card text-foreground shadow-2xs"
												: "text-muted-foreground hover:text-foreground"
										}`}
									>
										<Paperclip className="h-3.5 w-3.5" />
										Files ({attachments.length})
									</button>
									<button
										type="button"
										onClick={() => setActiveTab("activity")}
										className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
											activeTab === "activity"
												? "bg-card text-foreground shadow-2xs"
												: "text-muted-foreground hover:text-foreground"
										}`}
									>
										<Activity className="h-3.5 w-3.5" />
										Activity ({task.activities?.length ?? 0})
									</button>
								</div>

								{activeTab === "comments" && (
									<div className="space-y-4">
										{canEdit && (
											<form onSubmit={handleAddComment} className="flex gap-2">
												<Input
													value={commentBody}
													onChange={(e) => setCommentBody(e.target.value)}
													placeholder="Write a comment or update..."
													className="h-10 rounded-xl"
												/>
												<Button
													type="submit"
													disabled={addComment.isPending || !commentBody.trim()}
													className="h-10 shrink-0 rounded-xl bg-[#7a5357] px-3.5 text-white hover:bg-[#664347]"
												>
													{addComment.isPending ? (
														<Loader2 className="h-4 w-4 animate-spin" />
													) : (
														<Send className="h-4 w-4" />
													)}
												</Button>
											</form>
										)}

										{comments.length === 0 ? (
											<p className="py-6 text-center text-xs text-muted-foreground">
												No comments yet. Start the discussion!
											</p>
										) : (
											<div className="space-y-2.5">
												{comments.map((c) => {
													const canDel =
														c.authorId === currentUser?.id || myRole === "ADMIN";
													return (
														<div
															key={c.id}
															className="rounded-xl border border-border bg-background/60 p-3.5"
														>
															<div className="flex items-center justify-between gap-2">
																<div className="flex items-center gap-2">
																	<span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#7a5357] text-[10px] font-bold text-white">
																		{c.author.name.charAt(0).toUpperCase()}
																	</span>
																	<span className="text-xs font-semibold">
																		{c.author.name}
																	</span>
																	<span className="text-[11px] text-muted-foreground">
																		{new Date(c.createdAt).toLocaleString()}
																	</span>
																</div>
																{canDel && (
																	<button
																		type="button"
																		onClick={() => deleteComment.mutate(c.id)}
																		className="rounded p-1 text-muted-foreground hover:text-rose-500"
																		title="Delete comment"
																	>
																		<Trash2 className="h-3.5 w-3.5" />
																	</button>
																)}
															</div>
															<p className="mt-2 whitespace-pre-wrap text-sm text-foreground/90">
																{c.body}
															</p>
														</div>
													);
												})}
											</div>
										)}
									</div>
								)}

								{activeTab === "attachments" && (
									<div className="space-y-4">
										{canEdit && (
											<div>
												<input
													ref={fileInputRef}
													type="file"
													onChange={handleFileChange}
													className="hidden"
												/>
												<Button
													type="button"
													variant="outline"
													disabled={uploadAttachment.isPending}
													onClick={() => fileInputRef.current?.click()}
													className="h-11 w-full rounded-xl border-dashed"
												>
													{uploadAttachment.isPending ? (
														<Loader2 className="mr-2 h-4 w-4 animate-spin" />
													) : (
														<Upload className="mr-2 h-4 w-4" />
													)}
													{uploadAttachment.isPending
														? "Uploading to Cloudinary..."
														: "Upload File Attachment (max 10MB)"}
												</Button>
											</div>
										)}

										{attachments.length === 0 ? (
											<p className="py-6 text-center text-xs text-muted-foreground">
												No files attached to this task yet.
											</p>
										) : (
											<div className="space-y-2">
												{attachments.map((file) => {
													const canDel =
														file.uploadedById === currentUser?.id ||
														myRole === "ADMIN";
													return (
														<div
															key={file.id}
															className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3"
														>
															<div className="flex min-w-0 items-center gap-3">
																<div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#7a5357]/15 text-[#7a5357] dark:bg-[#7a5357]/30 dark:text-[#e3b8bc]">
																	<FileText className="h-4 w-4" />
																</div>
																<div className="min-w-0">
																	<p className="truncate text-sm font-medium">
																		{file.fileName}
																	</p>
																	<p className="text-[11px] text-muted-foreground">
																		{formatFileSize(file.fileSize)} · Uploaded by{" "}
																		{file.uploadedBy.name}
																	</p>
																</div>
															</div>
															<div className="flex shrink-0 items-center gap-1.5">
																<a
																	href={file.fileUrl}
																	target="_blank"
																	rel="noreferrer"
																	className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
																	title="Open file"
																>
																	<ExternalLink className="h-4 w-4" />
																</a>
																{canDel && (
																	<button
																		type="button"
																		onClick={() =>
																			deleteAttachment.mutate(file.id)
																		}
																		className="rounded-lg p-1.5 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-500"
																		title="Delete attachment"
																	>
																		<Trash2 className="h-4 w-4" />
																	</button>
																)}
															</div>
														</div>
													);
												})}
											</div>
										)}
									</div>
								)}

								{activeTab === "activity" && (
									<div className="space-y-2.5">
										{!task.activities || task.activities.length === 0 ? (
											<p className="py-6 text-center text-xs text-muted-foreground">
												No audit events recorded yet.
											</p>
										) : (
											task.activities.map((log) => (
												<div
													key={log.id}
													className="flex items-start gap-3 rounded-xl border border-border bg-background/50 p-3 text-xs"
												>
													<span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted font-bold">
														{log.actor.name.charAt(0).toUpperCase()}
													</span>
													<div className="min-w-0 flex-1">
														<p className="text-foreground">
															<span className="font-semibold">
																{log.actor.name}
															</span>{" "}
															<span className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] font-semibold">
																{log.action}
															</span>
														</p>
														{log.metadata && (
															<p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
																{JSON.stringify(log.metadata)}
															</p>
														)}
														<p className="mt-1 text-[11px] text-muted-foreground">
															{new Date(log.createdAt).toLocaleString()}
														</p>
													</div>
												</div>
											))
										)}
									</div>
								)}
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	);
}
