"use client";

import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

export function Navbar() {
	const user = useAuthStore((state) => state.user);
	const isLoading = useAuthStore((state) => state.isLoading);

	return (
		<header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/90 backdrop-blur-md">
			<div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
				<div className="flex items-center gap-8">
					<Link href="/" className="flex items-center gap-2">
						<span className="flex h-6 w-6 items-center justify-center rounded bg-zinc-950 text-xs font-bold text-white">
							S
						</span>
						<span className="text-sm font-semibold tracking-tight text-zinc-950">
							SprintDesk
						</span>
					</Link>

					<nav className="hidden items-center gap-6 text-[13px] font-medium text-zinc-500 md:flex">
						<a href="#capabilities" className="hover:text-zinc-950">
							Capabilities
						</a>
						<a href="#permissions" className="hover:text-zinc-950">
							Access Control
						</a>
						<a href="#analytics" className="hover:text-zinc-950">
							Analytics
						</a>
					</nav>
				</div>

				<div className="flex items-center gap-2.5">
					{!isLoading && user ? (
						<Link
							href="/dashboard"
							className={cn(
								buttonVariants({ size: "sm" }),
								"h-8 rounded-md bg-zinc-950 px-3.5 text-xs font-medium text-white hover:bg-zinc-800",
							)}
						>
							Open workspace
						</Link>
					) : (
						<>
							<Link
								href="/login"
								className={cn(
									buttonVariants({ variant: "ghost", size: "sm" }),
									"h-8 px-3 text-xs font-medium text-zinc-600 hover:text-zinc-950",
								)}
							>
								Sign in
							</Link>
							<Link
								href="/register"
								className={cn(
									buttonVariants({ size: "sm" }),
									"h-8 rounded-md bg-zinc-950 px-3.5 text-xs font-medium text-white hover:bg-zinc-800",
								)}
							>
								Start workspace
							</Link>
						</>
					)}
				</div>
			</div>
		</header>
	);
}