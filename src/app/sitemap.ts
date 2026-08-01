import type { MetadataRoute } from "next";
import { games, gameHref, leaderboardHref } from "@/lib/data";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/games`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/leaderboard`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${siteUrl}/login`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${siteUrl}/signup`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const gameRoutes = games.flatMap((game) => [
    {
      url: `${siteUrl}${gameHref(game.id)}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    {
      url: `${siteUrl}${leaderboardHref(game.id)}`,
      lastModified: now,
      changeFrequency: "hourly" as const,
      priority: 0.7,
    },
  ]);

  return [...staticRoutes, ...gameRoutes];
}
