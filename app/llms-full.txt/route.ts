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
  const bySlug = new Map(tools.map((tool) => [tool.slug, tool]));
  const activeSubs = subs
    .filter((sub) => sub.count > 0)
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  const sourcedGuides = tools
    .filter((tool) => tool.editorial?.guide)
    .sort((a, b) => a.name.localeCompare(b.name, "en"));

  const lines: string[] = [
    `# ${siteName} — Full Directory Knowledge Digest`,
    "",
    `> ${siteDescription}`,
    "",
    `- Canonical site: ${siteUrl}`,
    `- Compact index: ${siteUrl}/llms.txt`,
    `- XML sitemap: ${siteUrl}/sitemap.xml`,
    `- Catalog size: ${tools.length.toLocaleString("en")} AI tools across ${CATEGORIES.length} top categories and ${activeSubs.length} task buying guides`,
    `- Source-backed tool guides: ${sourcedGuides.length} listings checked against official product documentation`,
    "",
    "---",
    "",
    "## Source-Backed Tool Guides",
    "",
  ];

  for (const tool of sourcedGuides) {
    const guide = tool.editorial?.guide;
    if (!guide) continue;
    lines.push(`### ${tool.name}`);
    lines.push(`- Directory page: ${siteUrl}/tools/${tool.slug}`);
    lines.push(`- Official website: ${tool.url}`);
    lines.push(
      `- Category: ${tool.primary_category}${tool.sub ? ` / ${tool.sub}` : ""}`,
    );
    if (tool.pricing_detail) lines.push(`- Pricing model: ${tool.pricing_detail}`);
    lines.push(`- Platforms: ${guide.platforms.join(", ")}`);
    lines.push(`- Fact-checked: ${guide.checkedAt}`);
    if (tool.editorial?.seo?.description) {
      lines.push(`- Summary: ${tool.editorial.seo.description}`);
    }
    lines.push(`- Pricing notes: ${guide.pricingNote} (${guide.pricingUrl})`);
    lines.push("- Key capabilities:");
    for (const feat of guide.features) {
      lines.push(`  - **${feat.label}**: ${feat.text}`);
    }
    lines.push("- Practical limitations:");
    for (const lim of guide.limitations) {
      lines.push(`  - ${lim}`);
    }
    lines.push("- Comparable alternatives:");
    for (const alt of guide.alternatives) {
      const peer = bySlug.get(alt.slug);
      const label = peer ? `${peer.name} (${siteUrl}/tools/${peer.slug})` : alt.slug;
      lines.push(`  - ${label}: ${alt.reason}`);
    }
    if (tool.editorial?.faqs?.length) {
      lines.push("- Key questions:");
      for (const faq of tool.editorial.faqs) {
        lines.push(`  - Q: ${faq.question}`);
        lines.push(`    A: ${faq.answer}`);
      }
    }
    lines.push(
      `- Official sources: ${guide.sources.map((s) => `${s.label} (${s.url})`).join("; ")}`,
    );
    lines.push("");
  }

  lines.push("---", "", "## Category & Task Buying Guides", "");

  for (const cat of CATEGORIES) {
    const guide = CATEGORY_GUIDES[cat.slug];
    const count = tools.filter((t) => t.primary_category === cat.slug).length;
    lines.push(`### ${cat.name} (${count} tools)`);
    lines.push(`- URL: ${siteUrl}/categories/${cat.slug}`);
    lines.push(`- Overview: ${guide?.introduction ?? cat.description}`);
    if (guide?.criteria?.length) {
      lines.push(
        `- Evaluation criteria: ${guide.criteria.map((c) => c.label).join(", ")}`,
      );
    }
    lines.push("");
  }

  lines.push("### Task Subcategory Index", "");
  for (const sub of activeSubs) {
    const guide = CATEGORY_GUIDES[sub.slug];
    lines.push(
      `- [${sub.name}](${siteUrl}/categories/${sub.slug}) (${sub.count} tools): ${guide?.description ?? sub.description}`,
    );
  }
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
