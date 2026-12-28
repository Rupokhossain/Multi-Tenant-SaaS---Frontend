"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useEffect } from "react";
import { useAuthStore } from "@/store/useAuthStore";

export default function AuthLayout({ children }: { children: ReactNode }) {
	const router = useRouter();
	const user = useAuthStore((state) => state.user);
	const isLoading = useAuthStore((state) => state.isLoading);

	useEffect(() => {
		if (!isLoading && user) {
			router.replace("/dashboard");
		}
	}, [isLoading, user, router]);

	return (
		<div className="flex min-h-screen flex-col justify-between bg-zinc-50 px-4 py-8">
			<div className="mx-auto w-full max-w-md">
				<Link href="/" className="inline-flex items-center gap-2">
					<span className="flex h-7 w-7 items-center justify-center rounded bg-zinc-950 text-xs font-bold text-white">
						S
					</span>
					<span className="text-sm font-semibold tracking-tight text-zinc-950">
						SprintDesk
					</span>
				</Link>
			</div>

			<main className="mx-auto my-8 w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xs sm:p-8">
				{children}
			</main>

			<footer className="mx-auto w-full max-w-md text-center text-xs text-zinc-400">
				Multi-Tenant Workspace &amp; Workflow Platform
			</footer>
		</div>
	);
}