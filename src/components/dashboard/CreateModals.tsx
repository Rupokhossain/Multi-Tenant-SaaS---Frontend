"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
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
	useCreateOrganization,
	useCreateWorkspace,
} from "@/features/tenant/useTenantQueries";

const orgSchema = z.object({
	name: z.string().min(2, "Organization name must be at least 2 characters"),
});

export function CreateOrgModal({
	open,
	onOpenChange,
}: {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const createOrg = useCreateOrganization();
	const form = useForm<z.infer<typeof orgSchema>>({
		resolver: zodResolver(orgSchema),
		defaultValues: { name: "" },
	});

	const onSubmit = async (values: z.infer<typeof orgSchema>) => {
		await createOrg.mutateAsync(values);
		form.reset();
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="font-heading text-lg">
						Create organization
					</DialogTitle>
					<DialogDescription>
						An organization groups your isolated team workspaces and members.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="org-name" className="text-sm font-medium">
							Organization name
						</Label>
						<Input
							id="org-name"
							placeholder="TechBD Studio"
							className="h-11 text-base sm:text-sm"
							{...form.register("name")}
						/>
						{form.formState.errors.name && (
							<p className="text-sm text-rose-600">
								{form.formState.errors.name.message}
							</p>
						)}
					</div>

					<div className="flex justify-end gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={createOrg.isPending}
							className="bg-[#7a5357] text-white hover:bg-[#664347]"
						>
							{createOrg.isPending && (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							)}
							Create organization
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}

const wsSchema = z.object({
	name: z.string().min(2, "Workspace name must be at least 2 characters"),
	description: z.string().max(300).optional(),
});

export function CreateWorkspaceModal({
	orgId,
	open,
	onOpenChange,
}: {
	orgId: string | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}) {
	const createWs = useCreateWorkspace(orgId);
	const form = useForm<z.infer<typeof wsSchema>>({
		resolver: zodResolver(wsSchema),
		defaultValues: { name: "", description: "" },
	});

	const onSubmit = async (values: z.infer<typeof wsSchema>) => {
		await createWs.mutateAsync(values);
		form.reset();
		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle className="font-heading text-lg">
						Create isolated workspace
					</DialogTitle>
					<DialogDescription>
						Only members added to this workspace can access its boards and tasks.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="ws-name" className="text-sm font-medium">
							Workspace name
						</Label>
						<Input
							id="ws-name"
							placeholder="Engineering Team"
							className="h-11 text-base sm:text-sm"
							{...form.register("name")}
						/>
						{form.formState.errors.name && (
							<p className="text-sm text-rose-600">
								{form.formState.errors.name.message}
							</p>
						)}
					</div>

					<div className="space-y-2">
						<Label htmlFor="ws-desc" className="text-sm font-medium">
							Description (optional)
						</Label>
						<Input
							id="ws-desc"
							placeholder="Core API and frontend sprints"
							className="h-11 text-base sm:text-sm"
							{...form.register("description")}
						/>
					</div>

					<div className="flex justify-end gap-2 pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button
							type="submit"
							disabled={createWs.isPending}
							className="bg-[#7a5357] text-white hover:bg-[#664347]"
						>
							{createWs.isPending && (
								<Loader2 className="mr-2 h-4 w-4 animate-spin" />
							)}
							Create workspace
						</Button>
					</div>
				</form>
			</DialogContent>
		</Dialog>
	);
}
