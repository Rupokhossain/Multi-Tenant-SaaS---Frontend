"use client";

import { useQuery } from "@tanstack/react-query";
import {
	ArrowRight,
	Building2,
	CheckCircle2,
	FolderKanban,
	KeyRound,
	Layers,
	Loader2,
	Mail,
	ShieldCheck,
	User,
} from "lucide-react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { IApiResponse, IUser } from "@/types";

export default function ProfilePage() {
	const storeUser = useAuthStore((s) => s.user);

	const { data: profile, isLoading } = useQuery({
		queryKey: ["auth-me"],
		enabled: Boolean(storeUser),
		queryFn: async () => {
			const res = await api.get<IApiResponse<IUser>>("/auth/me");
			return res.data.data;
		},
	});

	const user = profile ?? storeUser;

	return (
		<DashboardShell>
			<div className="space-y-5">
				{/* Header */}
				<div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
					<h1 className="font-heading text-2xl font-bold tracking-tight">
						My Profile &amp; Access
					</h1>
					<p className="mt-1 text-sm text-muted-foreground">
						Inspect your verified identity, security status, and multi-tenant
						roles across organizations and workspaces.
					</p>
				</div>

				{isLoading && !user ? (
					<div className="flex items-center justify-center rounded-2xl border border-border bg-card py-16">
						<Loader2 className="h-7 w-7 animate-spin text-[#7a5357]" />
					</div>
				) : (
					user && (
						<>
							{/* Identity + Security Split */}
							<div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
								<div className="rounded-2xl border border-border bg-card p-6 lg:col-span-7">
									<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
										<div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7a5357] to-[#5d3d40] font-heading text-2xl font-bold text-white shadow-md">
											{user.name.charAt(0).toUpperCase()}
										</div>
										<div className="min-w-0">
											<div className="flex flex-wrap items-center gap-2">
												<h2 className="font-heading truncate text-xl font-bold">
													{user.name}
												</h2>
												{user.emailVerified && (
													<span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
														<CheckCircle2 className="h-3.5 w-3.5" />
														Verified
													</span>
												)}
											</div>
											<p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
												<Mail className="h-3.5 w-3.5" />
												{user.email}
											</p>
										</div>
									</div>

									<div className="mt-6 grid grid-cols-1 gap-3 border-t border-border pt-5 sm:grid-cols-3">
										<div className="rounded-xl border border-border bg-muted/30 p-3">
											<p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
												System Role
											</p>
											<p className="mt-1 flex items-center gap-1.5 font-mono text-sm font-semibold">
												<User className="h-3.5 w-3.5 text-[#7a5357]" />
												{user.role}
											</p>
										</div>
										<div className="rounded-xl border border-border bg-muted/30 p-3">
											<p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
												Organizations
											</p>
											<p className="mt-1 font-heading text-lg font-bold">
												{user.orgMemberships?.length ?? 0}
											</p>
										</div>
										<div className="rounded-xl border border-border bg-muted/30 p-3">
											<p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
												Workspaces
											</p>
											<p className="mt-1 font-heading text-lg font-bold">
												{user.workspaceMemberships?.length ?? 0}
											</p>
										</div>
									</div>
								</div>

								<div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 lg:col-span-5">
									<div>
										<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7a5357]/15 text-[#7a5357] dark:bg-[#7a5357]/25 dark:text-[#e3b8bc]">
											<ShieldCheck className="h-5 w-5" />
										</div>
										<h3 className="font-heading mt-3 text-lg font-bold">
											Session &amp; Password Security
										</h3>
										<p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
											Your access token stays strictly in memory via Zustand
											(no localStorage exposure), paired with rotating HttpOnly
											refresh cookies.
										</p>
									</div>

									<div className="mt-5 flex flex-wrap gap-2.5 border-t border-border pt-4">
										<Link
											href="/forgot-password"
											className="inline-flex h-9 items-center rounded-xl border border-border bg-background px-3.5 text-xs font-semibold hover:bg-muted"
										>
											<KeyRound className="mr-1.5 h-3.5 w-3.5" />
											Reset Password via OTP
										</Link>
									</div>
								</div>
							</div>

							{/* Memberships Grid */}
							<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
								{/* Organization Memberships */}
								<div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
									<div className="mb-4 flex items-center gap-2">
										<Building2 className="h-4 w-4 text-[#7a5357]" />
										<h3 className="font-heading text-lg font-bold">
											Organization Memberships
										</h3>
									</div>

									{!user.orgMemberships || user.orgMemberships.length === 0 ? (
										<p className="text-sm text-muted-foreground">
											Not a member of any organization yet.
										</p>
									) : (
										<div className="space-y-2.5">
											{user.orgMemberships.map((m) => (
												<div
													key={m.id}
													className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
												>
													<div className="min-w-0">
														<p className="truncate font-semibold">
															{m.organization.name}
														</p>
														<p className="font-mono text-xs text-muted-foreground">
															@{m.organization.slug}
														</p>
													</div>
													<div className="flex shrink-0 items-center gap-2">
														<span className="rounded-md bg-[#7a5357]/15 px-2 py-0.5 text-xs font-semibold text-[#7a5357] dark:text-[#e3b8bc]">
															{m.role}
														</span>
														<Link
															href={`/dashboard/orgs/${m.organizationId}/settings`}
															className="rounded-lg border border-border p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
															title="Organization settings"
														>
															<ArrowRight className="h-3.5 w-3.5" />
														</Link>
													</div>
												</div>
											))}
										</div>
									)}
								</div>

								{/* Workspace Memberships */}
								<div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
									<div className="mb-4 flex items-center gap-2">
										<Layers className="h-4 w-4 text-[#7a5357]" />
										<h3 className="font-heading text-lg font-bold">
											Workspace Access
										</h3>
									</div>

									{!user.workspaceMemberships ||
									user.workspaceMemberships.length === 0 ? (
										<p className="text-sm text-muted-foreground">
											Not assigned to any workspace yet.
										</p>
									) : (
										<div className="space-y-2.5">
											{user.workspaceMemberships.map((wm) => (
												<div
													key={wm.id}
													className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
												>
													<div className="min-w-0">
														<p className="truncate font-semibold">
															{wm.workspace.name}
														</p>
														<p className="font-mono text-xs text-muted-foreground">
															/{wm.workspace.slug}
														</p>
													</div>
													<div className="flex shrink-0 items-center gap-2">
														<span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold">
															{wm.role}
														</span>
														<Link
															href={`/dashboard/workspaces/${wm.workspaceId}/projects`}
															className="inline-flex h-8 items-center rounded-lg bg-[#7a5357] px-2.5 text-xs font-medium text-white hover:bg-[#664347]"
														>
															<FolderKanban className="mr-1 h-3.5 w-3.5" />
															Boards
														</Link>
													</div>
												</div>
											))}
										</div>
									)}
								</div>
							</div>
						</>
					)
				)}
			</div>
		</DashboardShell>
	);
}
