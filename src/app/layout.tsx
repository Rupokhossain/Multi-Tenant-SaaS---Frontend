import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
	subsets: ["latin"],
	variable: "--font-sans",
});

const mono = JetBrains_Mono({
	subsets: ["latin"],
	variable: "--font-mono",
});

export const metadata: Metadata = {
	title: "SprintDesk — Multi-Tenant Project & Workflow Management",
	description:
		"Isolated team workspaces, configurable project boards, file attachments, and team productivity analytics.",
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="en" className={`${jakarta.variable} ${mono.variable}`}>
			<body className="font-sans antialiased bg-white text-zinc-950">
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	);
}