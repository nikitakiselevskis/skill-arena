import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getCurrentUser } from "@/lib/supabase/server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pulse-arena.example"),
  title: {
    default: "Pulse Arena — Prove your skill.",
    template: "%s — Pulse Arena",
  },
  description:
    "Short, competitive skill games. Sharpen your reactions, climb the rankings, and challenge your friends.",
  openGraph: {
    title: "Pulse Arena — Prove your skill.",
    description: "Play short competitive skill games and own the leaderboard.",
    type: "website",
    siteName: "Pulse Arena",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulse Arena — Prove your skill.",
    description: "Short games. Pure skill. One leaderboard.",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AuthProvider initialUser={user}>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
