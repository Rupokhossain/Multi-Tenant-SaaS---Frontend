"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/useAuthStore";

export function Navbar() {
	const user = useAuthStore((state) => state.user);
	const isLoading = useAuthStore((state) => state.isLoading);
	const [mobileOpen, setMobileOpen] = useState(false);

	return (
		<header className="sticky top-0 z-50 border-b border-zinc-200 bg-white/95 backdrop-blur-md">
			<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
				<div className="flex items-center gap-8">
					<Link href="/" className="flex items-center gap-2.5">
						<span className="flex h-8 w-8 items-center justify-center rounded-md bg-zinc-950 text-sm font-bold text-white">
							S
						</span>
						<span className="text-base font-semibold tracking-tight text-zinc-950">
							SprintDesk
						</span>
					</Link>

					<nav className="hidden items-center gap-6 text-sm font-medium text-zinc-600 md:flex">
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

				{/* Desktop Actions */}
				<div className="hidden items-center gap-3 md:flex">
					{!isLoading && user ? (
						<Link
							href="/dashboard"
							className={cn(
								buttonVariants(),
								"h-9 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800",
							)}
						>
							Open workspace
						</Link>
					) : (
						<>
							<Link
								href="/login"
								className={cn(
									buttonVariants({ variant: "ghost" }),
									"h-9 px-3.5 text-sm font-medium text-zinc-700 hover:text-zinc-950",
								)}
							>
								Sign in
							</Link>
							<Link
								href="/register"
								className={cn(
									buttonVariants(),
									"h-9 rounded-md bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800",
								)}
							>
								Start workspace
							</Link>
						</>
					)}
				</div>

				{/* Mobile Hamburger */}
				<button
					type="button"
					onClick={() => setMobileOpen((prev) => !prev)}
					aria-label="Toggle menu"
					className="rounded-md p-2 text-zinc-700 hover:bg-zinc-100 md:hidden"
				>
					{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
				</button>
			</div>

			{/* Mobile Menu Drawer */}
			{mobileOpen && (
				<div className="border-t border-zinc-200 bg-white px-4 py-4 md:hidden">
					<nav className="flex flex-col space-y-3 text-sm font-medium text-zinc-700">
						<a
							href="#capabilities"
							onClick={() => setMobileOpen(false)}
							className="py-1"
						>
							Capabilities
						</a>
						<a
							href="#permissions"
							onClick={() => setMobileOpen(false)}
							className="py-1"
						>
							Access Control
						</a>
						<a
							href="#analytics"
							onClick={() => setMobileOpen(false)}
							className="py-1"
						>
							Analytics
						</a>
					</nav>
					<div className="mt-4 flex flex-col gap-2 border-t border-zinc-100 pt-4">
						{!isLoading && user ? (
							<Link
								href="/dashboard"
								className={cn(
									buttonVariants(),
									"h-10 w-full justify-center bg-zinc-950 text-sm text-white",
								)}
							>
								Open workspace
							</Link>
						) : (
							<>
								<Link
									href="/login"
									className={cn(
										buttonVariants({ variant: "outline" }),
										"h-10 w-full justify-center text-sm",
									)}
								>
									Sign in
								</Link>
								<Link
									href="/register"
									className={cn(
										buttonVariants(),
										"h-10 w-full justify-center bg-zinc-950 text-sm text-white",
									)}
								>
									Start workspace
								</Link>
							</>
						)}
					</div>
				</div>
			)}
		</header>
	);
}