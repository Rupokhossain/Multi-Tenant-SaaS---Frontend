"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, getApiErrorMessage } from "@/lib/api";
import { PasswordInput } from "@/components/ui/password-input";

const requestSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

const resetSchema = z.object({
  otp: z.string().length(6, "OTP must be 6 digits"),
  newPassword: z.string().min(6, "Password must be at least 6 characters"),
});

type RequestValues = z.infer<typeof requestSchema>;
type ResetValues = z.infer<typeof resetSchema>;

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "reset">("request");
  const [targetEmail, setTargetEmail] = useState("");

  const requestForm = useForm<RequestValues>({
    resolver: zodResolver(requestSchema),
  });

  const resetForm = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  });

  const handleRequestOtp = async (values: RequestValues) => {
    try {
      await api.post("/auth/forgot-password", values);
      setTargetEmail(values.email);
      setStep("reset");
      toast.success("Password reset OTP sent to your email.");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  const handleResetPassword = async (values: ResetValues) => {
    try {
      await api.post("/auth/reset-password", {
        email: targetEmail,
        otp: values.otp,
        newPassword: values.newPassword,
      });
      toast.success("Password reset successfully! Please sign in.");
      router.push("/login");
    } catch (error) {
      toast.error(getApiErrorMessage(error));
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          {step === "request"
            ? "Reset your password"
            : "Enter OTP & new password"}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          {step === "request"
            ? "We will send a 6-digit verification code to your email."
            : `Code sent to ${targetEmail} (valid for 5 minutes).`}
        </p>
      </div>

      {step === "request" ? (
        <form
          onSubmit={requestForm.handleSubmit(handleRequestOtp)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="name@company.com"
              {...requestForm.register("email")}
            />
            {requestForm.formState.errors.email && (
              <p className="text-xs text-rose-600">
                {requestForm.formState.errors.email.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={requestForm.formState.isSubmitting}
            className="w-full bg-zinc-950 text-white hover:bg-zinc-800"
          >
            {requestForm.formState.isSubmitting && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Send reset code
          </Button>
        </form>
      ) : (
        <form
          onSubmit={resetForm.handleSubmit(handleResetPassword)}
          className="space-y-4"
        >
          <div className="space-y-1.5">
            <Label htmlFor="otp">6-Digit OTP</Label>
            <Input
              id="otp"
              maxLength={6}
              placeholder="123456"
              className="font-mono text-center text-base tracking-[0.35em]"
              {...resetForm.register("otp")}
            />
            {resetForm.formState.errors.otp && (
              <p className="text-xs text-rose-600">
                {resetForm.formState.errors.otp.message}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassword">New password</Label>
            <PasswordInput
              id="newPassword"
              className="h-11 text-base sm:text-sm"
            />
            {resetForm.formState.errors.newPassword && (
              <p className="text-xs text-rose-600">
                {resetForm.formState.errors.newPassword.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            disabled={resetForm.formState.isSubmitting}
            className="w-full bg-zinc-950 text-white hover:bg-zinc-800"
          >
            {resetForm.formState.isSubmitting && (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            )}
            Update password
          </Button>
        </form>
      )}

      <p className="mt-6 text-center text-xs text-zinc-500">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="font-semibold text-zinc-950 hover:underline"
        >
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
