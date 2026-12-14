// The site's public address, used for absolute links (sitemap, link previews).
// Set SITE_URL in production (e.g. https://ideahub.example.org). On Vercel,
// the project's production domain is used automatically.

export const SITE_NAME = "IdeaHub";
/** The site-wide link-preview picture (src/app/opengraph-image.tsx). */
export const OG_IMAGE = { url: "/opengraph-image", width: 1200, height: 630, alt: "IdeaHub" };

export const SITE_DESCRIPTION = "Propose, vote and discuss ideas with the CSCC community.";

export const siteUrl = new URL(
  process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : undefined) ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000",
);
