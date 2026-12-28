import { create } from "zustand";

export type ThemeMode = "light" | "dark";

interface IThemeState {
	theme: ThemeMode;
	setTheme: (theme: ThemeMode) => void;
	toggleTheme: () => void;
}

export const useThemeStore = create<IThemeState>((set) => ({
	theme: "light",
	setTheme: (theme) => {
		if (typeof document !== "undefined") {
			document.documentElement.classList.toggle("dark", theme === "dark");
			localStorage.setItem("sprintdesk_theme", theme);
		}
		set({ theme });
	},
	toggleTheme: () =>
		set((state) => {
			const next: ThemeMode = state.theme === "light" ? "dark" : "light";
			if (typeof document !== "undefined") {
				document.documentElement.classList.toggle("dark", next === "dark");
				localStorage.setItem("sprintdesk_theme", next);
			}
			return { theme: next };
		}),
}));
