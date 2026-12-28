"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import axios from "axios";
import { type ReactNode, useEffect, useState } from "react";
import { Toaster } from "sonner";
import { API_BASE_URL, api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { IApiResponse, IUser } from "@/types";


let initPromise: Promise<void> | null = null;

const restoreSession = () => {
	if (initPromise) return initPromise;

	initPromise = (async () => {
		const { setAccessToken, setAuth, clearAuth } = useAuthStore.getState();

		try {
			const refreshRes = await axios.post(
				`${API_BASE_URL}/auth/refresh-token`,
				{},
				{ withCredentials: true },
			);
			const accessToken: string = refreshRes.data.data.accessToken;
			setAccessToken(accessToken);

			const meRes = await api.get<IApiResponse<IUser>>("/auth/me");
			setAuth(accessToken, meRes.data.data);
		} catch {
			clearAuth();
		}
	})();

	return initPromise;
};

export function AppProviders({ children }: { children: ReactNode }) {
	const [queryClient] = useState(
		() =>
			new QueryClient({
				defaultOptions: {
					queries: {
						staleTime: 30 * 1000,
						retry: 1,
						refetchOnWindowFocus: false,
					},
				},
			}),
	);

	useEffect(() => {
		restoreSession();
	}, []);

	return (
		<QueryClientProvider client={queryClient}>
			{children}
			<Toaster position="top-right" richColors closeButton />
		</QueryClientProvider>
	);
}