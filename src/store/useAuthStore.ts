import { create } from "zustand";
import type { IUser } from "@/types";

interface IAuthState {
	user: IUser | null;
	accessToken: string | null;
	isLoading: boolean;
	setAccessToken: (token: string | null) => void;
	setAuth: (token: string, user: IUser) => void;
	setLoading: (loading: boolean) => void;
	clearAuth: () => void;
}

export const useAuthStore = create<IAuthState>((set) => ({
	user: null,
	accessToken: null,
	isLoading: true,

	setAccessToken: (accessToken) => set({ accessToken }),
	setAuth: (accessToken, user) =>
		set({ accessToken, user, isLoading: false }),
	setLoading: (isLoading) => set({ isLoading }),
	clearAuth: () => set({ user: null, accessToken: null, isLoading: false }),
}));