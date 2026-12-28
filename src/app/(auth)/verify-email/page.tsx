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
import { api, getApiErrorMessage } from "@/lib/api";

const verifySchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

type VerifyFormValues = z.infer<typeof verifySchema>;

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultEmail = searchParams.get("email") || "";

  const [cooldown, setCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<VerifyFormValues>({
    resolver: zodResolver(verifySchema),
    defaultValues: {
      email: defaultEmail,
      otp: "",
    },
  });

  const watchedEmail = watch("email");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleResendOtp = async () => {
    if (!watchedEmail) {
      toast.error("Please enter your email address first.");
      return;
    }
    setIsResending(true);
    try {
      await api.post("/auth/resend-otp", { email: watchedEmail });
      toast.success("A new 6-digit OTP has been sent to your email.");
      setCooldown(60);
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    } finally {
      setIsResending(false);
    }
  };

  const onSubmit = async (values: VerifyFormValues) => {
    try {
      await api.post("/auth/verify-email", values);
      toast.success("Email verified! You can now sign in.");
      router.push("/login");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          Verify your email
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Enter the 6-digit verification code sent to your inbox.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="name@company.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-rose-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="otp">6-Digit OTP</Label>
          <Input
            id="otp"
            maxLength={6}
            placeholder="123456"
            className="font-mono text-center text-base tracking-[0.35em]"
            {...register("otp")}
          />
          {errors.otp && (
            <p className="text-xs text-rose-600">{errors.otp.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-zinc-950 text-white hover:bg-zinc-800"
        >
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Verify email
        </Button>
      </form>

      <div className="mt-5 flex items-center justify-between border-t border-zinc-100 pt-4 text-xs">
        <button
          type="button"
          disabled={cooldown > 0 || isResending}
          onClick={handleResendOtp}
          className="font-medium text-zinc-700 hover:text-zinc-950 disabled:cursor-not-allowed disabled:text-zinc-400"
        >
          {isResending
            ? "Sending..."
            : cooldown > 0
              ? `Resend OTP in ${cooldown}s`
              : "Resend OTP"}
        </button>

        <Link
          href="/login"
          className="font-medium text-zinc-500 hover:text-zinc-900"
        >
          Back to sign in
        </Link>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={<div className="py-8 text-center text-sm">Loading...</div>}
    >
      <VerifyEmailForm />
    </Suspense>
  );
}
