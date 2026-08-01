import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AuthProvider } from "@/components/auth-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getSiteUrl } from "@/lib/site";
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

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Pulse Arena — Prove your skill.",
    template: "%s — Pulse Arena",
  },
  description:
    "Short, competitive skill games. Sharpen your reactions, climb the rankings, and challenge your friends.",
  applicationName: "Pulse Arena",
  authors: [{ name: "Pulse Arena" }],
  keywords: [
    "reaction time",
    "aim trainer",
    "skill games",
    "leaderboard",
    "competitive games",
    "Pulse Arena",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Pulse Arena — Prove your skill.",
    description: "Play short competitive skill games and own the leaderboard.",
    type: "website",
    siteName: "Pulse Arena",
    url: siteUrl,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulse Arena — Prove your skill.",
    description: "Short games. Pure skill. One leaderboard.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#08090c",
  width: "device-width",
  initialScale: 1,
  colorScheme: "dark",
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
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <AuthProvider initialUser={user}>
          <Header />
          <main id="main-content" className="flex-1" tabIndex={-1}>
            {children}
          </main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
