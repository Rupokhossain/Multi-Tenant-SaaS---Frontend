"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { api, getApiErrorMessage } from "@/lib/api";

const registerSchema = z.object({
	name: z.string().min(2, "Name must be at least 2 characters"),
	email: z.string().email("Please enter a valid email address"),
	password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
	const router = useRouter();

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<RegisterFormValues>({
		resolver: zodResolver(registerSchema),
	});

	const onSubmit = async (values: RegisterFormValues) => {
		try {
			await api.post("/auth/register", values);
			toast.success("Account created! Check your email for the 6-digit OTP.");
			router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
		} catch (error) {
			toast.error(getApiErrorMessage(error));
		}
	};

	return (
		<div>
			<div className="mb-6">
				<h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
					Create your account
				</h1>
				<p className="mt-1.5 text-sm text-zinc-600">
					Start by verifying your email, then set up your organization.
				</p>
			</div>

			<form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
				<div className="space-y-2">
					<Label htmlFor="name" className="text-sm font-medium">
						Full name
					</Label>
					<Input
						id="name"
						placeholder="Siam Ahmed"
						className="h-11 text-base sm:text-sm"
						{...register("name")}
					/>
					{errors.name && (
						<p className="text-sm text-rose-600">{errors.name.message}</p>
					)}
				</div>

				<div className="space-y-2">
					<Label htmlFor="email" className="text-sm font-medium">
						Work email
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
					<Label htmlFor="password" className="text-sm font-medium">
						Password
					</Label>
					<PasswordInput
						id="password"
						placeholder="At least 6 characters"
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
					Continue
				</Button>
			</form>

			<p className="mt-6 text-center text-sm text-zinc-600">
				Already have an account?{" "}
				<Link
					href="/login"
					className="font-semibold text-zinc-950 hover:underline"
				>
					Sign in
				</Link>
			</p>
		</div>
	);
}