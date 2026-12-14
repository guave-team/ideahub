import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

// /robots.txt: tells search engines what to skip. Private pages are also
// protected by login checks; this just keeps them out of search results.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/profile", "/my-ideas", "/ideas/new", "/login", "/signup", "/api/"],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
