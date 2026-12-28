"use client";

import { Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useLogout } from "@/features/auth/useLogout";
import { useAuthStore } from "@/store/useAuthStore";

export default function DashboardPage() {
	const router = useRouter();
	const user = useAuthStore((s) => s.user);
	const isLoading = useAuthStore((s) => s.isLoading);
	const logout = useLogout();

	useEffect(() => {
		if (!isLoading && !user) {
			router.replace("/login");
		}
	}, [isLoading, user, router]);

	if (isLoading || !user) {
		return (
			<div className="flex min-h-screen items-center justify-center bg-zinc-50">
				<Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-zinc-50 px-4 py-8 sm:px-6">
			<div className="mx-auto max-w-4xl rounded-xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
				<div className="flex flex-col justify-between gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-center">
					<div>
						<h1 className="text-2xl font-semibold text-zinc-950">
							Welcome, {user.name}
						</h1>
						<p className="mt-1 text-sm text-zinc-600">{user.email}</p>
					</div>
					<Button variant="outline" onClick={logout} className="w-fit text-sm">
						<LogOut className="mr-2 h-4 w-4" />
						Sign out
					</Button>
				</div>

				<div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div className="rounded-lg border border-zinc-200 p-4">
						<p className="text-sm font-medium text-zinc-500">Organizations</p>
						<p className="mt-1 text-2xl font-semibold text-zinc-950">
							{user.orgMemberships?.length ?? 0}
						</p>
					</div>
					<div className="rounded-lg border border-zinc-200 p-4">
						<p className="text-sm font-medium text-zinc-500">Workspaces</p>
						<p className="mt-1 text-2xl font-semibold text-zinc-950">
							{user.workspaceMemberships?.length ?? 0}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
}