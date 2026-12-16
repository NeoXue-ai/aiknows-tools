// In production set NEXT_PUBLIC_SITE_URL in Vercel (Project → Settings →
// Environment Variables). Default to the canonical production custom domain so
// build-time artifacts (sitemap.xml, robots.txt, canonicals, llms.txt) stay
// accurate even if the env var is omitted.
const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://aiknows.tools";
export const siteUrl = rawSiteUrl.replace(/\s+/g, "").replace(/\/+$/, "");

export const siteName = "AIKnows";

export const siteTitle = "AI Tools Directory for Work & Creativity";

export const siteDescription =
  "Discover AI tools for writing, design, coding and research. Compare features, pricing options and practical uses, with links to official websites.";
