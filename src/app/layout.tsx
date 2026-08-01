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
    default: "Pulse Arena — Train faster. Compete globally.",
    template: "%s — Pulse Arena",
  },
  description:
    "Competitive browser skill games for reaction, aim, timing, memory, and quick math — with personal bests and public leaderboards.",
  applicationName: "Pulse Arena",
  authors: [{ name: "Pulse Arena" }],
  keywords: [
    "reaction time",
    "aim trainer",
    "skill games",
    "leaderboard",
    "competitive games",
    "quick math",
    "simon says",
    "Pulse Arena",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Pulse Arena — Train faster. Compete globally.",
    description:
      "Short competitive games for reaction, memory, timing, aim, and mental speed.",
    type: "website",
    siteName: "Pulse Arena",
    url: siteUrl,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulse Arena — Train faster. Compete globally.",
    description: "Short skill games. Personal bests. Public rankings.",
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
