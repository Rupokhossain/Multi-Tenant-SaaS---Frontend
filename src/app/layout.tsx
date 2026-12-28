import type { Metadata } from "next";
import { DM_Sans, JetBrains_Mono, Outfit } from "next/font/google";
import { AppProviders } from "@/providers/AppProviders";
import "./globals.css";

const dmSans = DM_Sans({
	subsets: ["latin"],
	variable: "--font-sans",
});

const outfit = Outfit({
	subsets: ["latin"],
	variable: "--font-heading",
});

const jetbrainsMono = JetBrains_Mono({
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
		<html
			lang="en"
			suppressHydrationWarning
			className={`${dmSans.variable} ${outfit.variable} ${jetbrainsMono.variable}`}
		>
			<body className="font-sans antialiased bg-background text-foreground">
				<AppProviders>{children}</AppProviders>
			</body>
		</html>
	);
}
