"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const clearAuth = useAuthStore((state) => state.clearAuth);

  return async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // সার্ভার এরর দিলেও ক্লায়েন্ট সেশন ক্লিয়ার হবে
    } finally {
      clearAuth();
      queryClient.clear();
      router.push("/login");
    }
  };
}
