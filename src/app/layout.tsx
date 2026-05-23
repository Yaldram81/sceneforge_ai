import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SceneForge AI — AI-Powered Film Pre-Production Studio",
  description:
    "Transform your screenplay into a full pre-production package with AI-powered script analysis, character generation, storyboarding, concept art, and location scouting.",
  keywords: [
    "film production",
    "AI",
    "screenwriting",
    "storyboard",
    "concept art",
    "pre-production",
    "SceneForge",
  ],
  authors: [{ name: "SceneForge AI" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "SceneForge AI — AI-Powered Film Pre-Production Studio",
    description:
      "Transform your screenplay into a full pre-production package with AI.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="dark">
      <body className={`${inter.variable} antialiased bg-background text-foreground`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster richColors position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
