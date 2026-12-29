"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { api, getApiErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import type { IApiResponse, IUser } from "@/types";

const loginSchema = z.object({
	email: z.string().email("Please enter a valid email address"),
	password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

function LoginForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const redirectTo = searchParams.get("redirect") || "/dashboard";
	const isDemoParam = searchParams.get("demo") === "1";

	const setAccessToken = useAuthStore((s) => s.setAccessToken);
	const setAuth = useAuthStore((s) => s.setAuth);

	const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);
	const [demoSigningIn, setDemoSigningIn] = useState(false);

	const {
		register,
		handleSubmit,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
	});

	useEffect(() => {
		if (isDemoParam) {
			setValue("email", "admin@sprintdesk.app");
			setValue("password", "Password123!");
		}
	}, [isDemoParam, setValue]);

	const handleOneClickDemoLogin = async () => {
		setValue("email", "admin@sprintdesk.app");
		setValue("password", "Password123!");
		setDemoSigningIn(true);
		try {
			await onSubmit({
				email: "admin@sprintdesk.app",
				password: "Password123!",
			});
		} finally {
			setDemoSigningIn(false);
		}
	};

	const onSubmit = async (values: LoginFormValues) => {
		setUnverifiedEmail(null);
		try {
			const loginRes = await api.post<
				IApiResponse<{ accessToken: string; user: IUser }>
			>("/auth/login", values);

			const { accessToken } = loginRes.data.data;
			setAccessToken(accessToken);

			const meRes = await api.get<IApiResponse<IUser>>("/auth/me");
			setAuth(accessToken, meRes.data.data);

			toast.success("Signed in successfully");
			router.push(redirectTo);
		} catch (error) {
			const message = getApiErrorMessage(error);
			if (message.toLowerCase().includes("verify your email")) {
				setUnverifiedEmail(values.email);
			}
			toast.error(message);
		}
	};

	return (
		<div>
			<div className="mb-6">
				<h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
					Sign in to SprintDesk
				</h1>
				<p className="mt-1.5 text-sm text-zinc-600">
					Enter your credentials to access your workspaces.
				</p>
			</div>

			{unverifiedEmail && (
				<div className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900">
					<p className="font-medium">Email verification required.</p>
					<Link
						href={`/verify-email?email=${encodeURIComponent(unverifiedEmail)}`}
						className="mt-1 inline-block font-semibold text-amber-950 underline"
					>
						Verify {unverifiedEmail} now
					</Link>
				</div>
			)}

			<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
				<div className="space-y-2">
					<Label htmlFor="email" className="text-sm font-medium">
						Email
					</Label>
					<Input
						id="email"
						type="email"
						placeholder="name@company.com"
						className="h-11 text-base sm:text-sm"
						{...register("email")}
					/>
					{errors.email && (
						<p className="text-sm text-rose-600">{errors.email.message}</p>
					)}
				</div>

				<div className="space-y-2">
					<div className="flex items-center justify-between">
						<Label htmlFor="password" className="text-sm font-medium">
							Password
						</Label>
						<Link
							href="/forgot-password"
							className="text-sm font-medium text-zinc-600 hover:text-zinc-950"
						>
							Forgot password?
						</Link>
					</div>
					<PasswordInput
						id="password"
						placeholder="••••••••"
						className="h-11 text-base sm:text-sm"
						{...register("password")}
					/>
					{errors.password && (
						<p className="text-sm text-rose-600">{errors.password.message}</p>
					)}
				</div>

				<Button
					type="submit"
					disabled={isSubmitting}
					className="h-11 w-full bg-zinc-950 text-sm font-medium text-white hover:bg-zinc-800"
				>
					{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
					Sign in
				</Button>
			</form>

			<div className="mt-4">
				<Button
					type="button"
					variant="outline"
					disabled={demoSigningIn || isSubmitting}
					onClick={handleOneClickDemoLogin}
					className="h-10 w-full text-sm font-medium"
				>
					{demoSigningIn && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
					1-Click Demo Sign In (admin@sprintdesk.app)
				</Button>
			</div>

			<p className="mt-6 text-center text-sm text-zinc-600">
				Don&apos;t have an account?{" "}
				<Link
					href="/register"
					className="font-semibold text-zinc-950 hover:underline"
				>
					Create account
				</Link>
			</p>
		</div>
	);
}

export default function LoginPage() {
	return (
		<Suspense fallback={<div className="py-8 text-center text-sm">Loading...</div>}>
			<LoginForm />
		</Suspense>
	);
}