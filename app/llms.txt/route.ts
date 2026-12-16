import { CATEGORIES } from "@/features/catalog/taxonomy";
import { CATEGORY_GUIDES } from "@/features/catalog/category-guides";
import {
  getPublicSubcategories,
  getPublicTools,
} from "@/features/catalog/server";
import { siteUrl, siteName, siteDescription } from "@/lib/site";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const [tools, subs] = await Promise.all([
    getPublicTools(),
    getPublicSubcategories(),
  ]);
  const activeSubs = subs
    .filter((sub) => sub.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const sourcedGuides = tools
    .filter((tool) => tool.editorial?.guide)
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
  const seoReviewed = tools
    .filter((tool) => tool.editorial?.seo && !tool.editorial?.guide)
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

  const lines = [
    `# ${siteName}`,
    "",
    `> ${siteDescription} Independent catalog of ${tools.length.toLocaleString("en")} AI tools organized into ${CATEGORIES.length} categories and ${activeSubs.length} task buying guides, with pricing models, alternatives, and source-backed guides.`,
    "",
    "## Main pages",
    `- [Home](${siteUrl}/): AI tools directory overview, discovery shelf, and featured guides`,
    `- [Browse All Tools](${siteUrl}/tools): searchable index of ${tools.length.toLocaleString("en")} AI tools`,
    `- [Categories & Task Guides](${siteUrl}/categories): ${CATEGORIES.length} core categories and ${activeSubs.length} task buying guides`,
    `- [Workflow Collections](${siteUrl}/collections): curated multi-step AI tool workflows`,
    `- [FAQ](${siteUrl}/faq): directory methodology, pricing labels, and sourcing policy`,
    `- [About](${siteUrl}/about): editorial standards and independent curation approach`,
    "",
    "## Core categories",
    ...CATEGORIES.map((cat) => {
      const count = tools.filter((t) => t.primary_category === cat.slug).length;
      const desc = CATEGORY_GUIDES[cat.slug]?.description ?? cat.description;
      return `- [${cat.name}](${siteUrl}/categories/${cat.slug}) (${count} tools): ${desc}`;
    }),
    "",
    "## Task buying guides",
    ...activeSubs.map((sub) => {
      const desc = CATEGORY_GUIDES[sub.slug]?.description ?? sub.description;
      return `- [${sub.name}](${siteUrl}/categories/${sub.slug}) (${sub.count} tools): ${desc}`;
    }),
    "",
    `## Source-backed tool guides (${sourcedGuides.length})`,
    ...sourcedGuides.map((tool) => {
      const checked = tool.editorial?.guide?.checkedAt;
      const pricing = tool.pricing_detail ? `${tool.pricing_detail}, ` : "";
      const summary =
        tool.editorial?.seo?.description ??
        tool.tagline ??
        "Source-backed guide available.";
      return `- [${tool.name}](${siteUrl}/tools/${tool.slug}) (${pricing}checked ${checked}): ${summary}`;
    }),
    "",
    `## Additional reviewed listings (${seoReviewed.length})`,
    ...seoReviewed.map((tool) => {
      const summary =
        tool.editorial?.seo?.description ??
        tool.tagline ??
        "Reviewed directory listing.";
      return `- [${tool.name}](${siteUrl}/tools/${tool.slug}): ${summary}`;
    }),
    "",
    "## Full knowledge digest & discovery",
    `- [Full Markdown Digest](${siteUrl}/llms-full.txt): expanded facts, features, pricing notes, platforms, alternatives, and official sources for all sourced guides`,
    `- [XML Sitemap](${siteUrl}/sitemap.xml): complete canonical URL list`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
