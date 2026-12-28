"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, CheckCircle2, Loader2, XCircle } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { api, getApiErrorMessage } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";
import type { IApiResponse } from "@/types";

interface IInvitePreview {
	id: string;
	email: string;
	orgRole: string;
	workspaceRole: string | null;
	expiresAt: string;
	organization: { id: string; name: string; slug: string };
	workspace: { id: string; name: string; slug: string } | null;
}

export default function AcceptInvitePage() {
	const { token } = useParams<{ token: string }>();
	const router = useRouter();
	const queryClient = useQueryClient();
	const user = useAuthStore((s) => s.user);
	const isAuthLoading = useAuthStore((s) => s.isLoading);

	const { data, isLoading, error } = useQuery({
		queryKey: ["invite-preview", token],
		enabled: Boolean(token),
		retry: false,
		queryFn: async () => {
			const res = await api.get<IApiResponse<IInvitePreview>>(
				`/invites/${token}`,
			);
			return res.data.data;
		},
	});

	const acceptMutation = useMutation({
		mutationFn: async () => {
			await api.post(`/invites/${token}/accept`);
		},
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["orgs"] });
			toast.success("Invitation accepted! Welcome to the team.");
			router.push("/dashboard");
		},
		onError: (err) => toast.error(getApiErrorMessage(err)),
	});

	return (
		<div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
			<div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
				{isLoading || isAuthLoading ? (
					<div className="flex flex-col items-center py-8">
						<Loader2 className="h-7 w-7 animate-spin text-indigo-600" />
						<p className="mt-3 text-sm text-slate-500">Loading invitation...</p>
					</div>
				) : error || !data ? (
					<div className="text-center">
						<XCircle className="mx-auto h-10 w-10 text-rose-500" />
						<h1 className="mt-3 text-xl font-semibold text-slate-900">
							Invalid or Expired Invitation
						</h1>
						<p className="mt-1.5 text-sm text-slate-600">
							{getApiErrorMessage(error, "This invitation link is no longer valid.")}
						</p>
						<Link
							href="/dashboard"
							className={cn(
								buttonVariants(),
								"mt-6 bg-indigo-600 text-white hover:bg-indigo-700",
							)}
						>
							Go to Dashboard
						</Link>
					</div>
				) : (
					<div>
						<div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
							<Building2 className="h-6 w-6" />
						</div>
						<h1 className="mt-4 text-xl font-semibold text-slate-900">
							Join {data.organization.name}
						</h1>
						<p className="mt-1 text-sm text-slate-600">
							Invited email:{" "}
							<span className="font-medium text-slate-900">{data.email}</span>
						</p>

						<div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3.5 text-sm">
							<div className="flex justify-between">
								<span className="text-slate-500">Organization Role</span>
								<span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700">
									{data.orgRole}
								</span>
							</div>
							{data.workspace && (
								<div className="flex justify-between">
									<span className="text-slate-500">Workspace</span>
									<span className="font-medium text-slate-900">
										{data.workspace.name} ({data.workspaceRole})
									</span>
								</div>
							)}
						</div>

						{user ? (
							<div className="mt-6 space-y-3">
								<p className="text-xs text-slate-500">
									Signed in as <strong>{user.email}</strong>
								</p>
								<Button
									onClick={() => acceptMutation.mutate()}
									disabled={acceptMutation.isPending}
									className="h-11 w-full bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
								>
									{acceptMutation.isPending ? (
										<Loader2 className="mr-2 h-4 w-4 animate-spin" />
									) : (
										<CheckCircle2 className="mr-2 h-4 w-4" />
									)}
									Accept Invitation
								</Button>
							</div>
						) : (
							<div className="mt-6 space-y-2.5">
								<Link
									href={`/login?redirect=${encodeURIComponent(`/invite/${token}`)}`}
									className={cn(
										buttonVariants(),
										"h-11 w-full justify-center bg-indigo-600 text-sm text-white hover:bg-indigo-700",
									)}
								>
									Sign in to accept
								</Link>
								<Link
									href="/register"
									className={cn(
										buttonVariants({ variant: "outline" }),
										"h-11 w-full justify-center text-sm",
									)}
								>
									Create a new account
								</Link>
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	);
}