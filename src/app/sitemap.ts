import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/lib/site";
import { getSitemapData } from "@/server/queries/ideas";

// /sitemap.xml: the list of public pages for search engines.
// Approved ideas only (BR04): pending, rejected and archived ideas never appear.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // built when requested, so the build never needs the database
  const { ideas, authors } = await getSitemapData(); // cached, refreshed with the "ideas" tag
  const url = (path: string) => new URL(path, siteUrl).href;

  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    ...ideas.map((idea) => ({
      url: url(`/ideas/${idea.id}`),
      lastModified: idea.updatedAt,
      changeFrequency: "weekly" as const,
      priority: idea.isFeatured ? 0.9 : 0.7,
    })),
    ...authors.map((username) => ({ url: url(`/u/${username}`), changeFrequency: "weekly" as const, priority: 0.4 })),
  ];
}
