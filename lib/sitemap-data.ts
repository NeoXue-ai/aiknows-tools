import type { MetadataRoute } from "next";
import {
  getPublicSubcategories,
  getPublicTools,
} from "@/features/catalog/server";
import { CATEGORIES } from "@/lib/seo/tool-schema";
import { PAGE_SIZE } from "@/features/catalog/query";
import { browsePath } from "@/features/catalog/urls";
import { siteUrl } from "@/lib/site";

/**
 * Last-modification date for a URL, or nothing.
 *
 * Only real, recorded dates are used: the editorial review date from a tool
 * guide, or a publication date where one was verified. Most imported records
 * carry neither, and inventing a date for them would train crawlers to ignore
 * every lastmod on the site. A missing lastmod is honest; a fabricated one is
 * worse than none.
 */
function recordedDate(tool: {
  editorial?: { guide?: { checkedAt?: string } };
  published_at?: string | null;
}): string | undefined {
  const reviewed = tool.editorial?.guide?.checkedAt?.trim();
  if (reviewed) return reviewed;
  const published = tool.published_at?.trim();
  return published || undefined;
}

export async function getSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const tools = await getPublicTools();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, priority: 1.0 },
    { url: `${siteUrl}/tools`, priority: 0.8 },
    { url: `${siteUrl}/categories`, priority: 0.8 },
    { url: `${siteUrl}/pricing`, priority: 0.5 },
    { url: `${siteUrl}/collections`, priority: 0.6 },
    { url: `${siteUrl}/submit`, priority: 0.5 },
    { url: `${siteUrl}/about`, priority: 0.4 },
    { url: `${siteUrl}/faq`, priority: 0.4 },
    { url: `${siteUrl}/contact`, priority: 0.4 },
  ];

  const toolRoutes: MetadataRoute.Sitemap = tools.map((tool) => {
    const lastModified = recordedDate(tool);
    return {
      url: `${siteUrl}/tools/${tool.slug}`,
      priority: 0.7,
      ...(lastModified ? { lastModified } : {}),
    };
  });

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORIES.filter((c) =>
    tools.some((t) => t.primary_category === c.slug),
  ).map((category) => ({
    url: `${siteUrl}/categories/${category.slug}`,
    priority: 0.7,
  }));

  const subs = await getPublicSubcategories();
  const subRoutes: MetadataRoute.Sitemap = subs
    .filter((sub) => sub.count > 0)
    .map((sub) => ({
      url: `${siteUrl}/categories/${sub.slug}`,
      priority: 0.6,
    }));

  const paginationRoutes: MetadataRoute.Sitemap = [];
  const lists = [
    { path: "/tools", count: tools.length },
    ...CATEGORIES.map((c) => ({
      path: `/categories/${c.slug}`,
      count: tools.filter((t) => t.primary_category === c.slug).length,
    })),
    ...subs.map((s) => ({ path: `/categories/${s.slug}`, count: s.count })),
  ];
  for (const list of lists)
    for (let page = 2; page <= Math.ceil(list.count / PAGE_SIZE); page++)
      paginationRoutes.push({
        url: `${siteUrl}${browsePath(list.path, page)}`,
      });
  return [
    ...staticRoutes,
    ...toolRoutes,
    ...categoryRoutes,
    ...subRoutes,
    ...paginationRoutes,
  ];
}
