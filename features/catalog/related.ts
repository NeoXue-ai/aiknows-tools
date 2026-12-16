import type { Tool } from "./types";

const generic = new Set(["ai", "tool", "tools", "artificial-intelligence"]);

// Deterministic cyclic distance over sorted slugs so equal-score peers form a
// balanced ring instead of funneling all internal links onto A–B tool names.
function cyclicRank(
  slugIndex: Map<string, number>,
  sourceSlug: string,
  targetSlug: string,
  total: number,
): number {
  const from = slugIndex.get(sourceSlug) ?? 0;
  const to = slugIndex.get(targetSlug) ?? 0;
  return (to - from + total) % total;
}

export function relatedTools(tools: Tool[], tool: Tool, limit = 6): Tool[] {
  const curated = tool.editorial?.guide?.alternatives;
  if (curated)
    return curated
      .flatMap((a) => {
        const match = tools.find((t) => t.slug === a.slug);
        return match ? [match] : [];
      })
      .slice(0, limit);

  const sortedSlugs = tools.map((t) => t.slug).sort();
  const slugIndex = new Map(sortedSlugs.map((slug, idx) => [slug, idx]));
  const total = Math.max(sortedSlugs.length, 1);

  const tags = new Set(tool.tags.filter((t) => !generic.has(t.toLowerCase())));
  const scored = tools
    .filter((t) => t.slug !== tool.slug)
    .map((t) => ({
      tool: t,
      score:
        (tool.subcategory && t.subcategory === tool.subcategory ? 10 : 0) +
        t.tags.filter((tag) => tags.has(tag)).length * 2,
    }))
    .filter((t) => t.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        cyclicRank(slugIndex, tool.slug, a.tool.slug, total) -
          cyclicRank(slugIndex, tool.slug, b.tool.slug, total),
    )
    .map((t) => t.tool);

  if (tool.subcategory && scored.length > limit) {
    // Guarantee every tool in the same subcategory participates in a connected
    // internal-link ring even when its tags array is empty (prevents orphans).
    const sameSubRing = tools
      .filter((t) => t.slug !== tool.slug && t.subcategory === tool.subcategory)
      .sort(
        (a, b) =>
          cyclicRank(slugIndex, tool.slug, a.slug, total) -
          cyclicRank(slugIndex, tool.slug, b.slug, total),
      )
      .slice(0, 2);
    const chosen: Tool[] = [];
    const seen = new Set<string>();
    for (const item of scored.slice(
      0,
      Math.max(limit - sameSubRing.length, 0),
    )) {
      seen.add(item.slug);
      chosen.push(item);
    }
    for (const item of [...sameSubRing, ...scored]) {
      if (chosen.length >= limit) break;
      if (seen.has(item.slug)) continue;
      seen.add(item.slug);
      chosen.push(item);
    }
    return chosen;
  }

  if (scored.length > 0 || tool.subcategory) return scored.slice(0, limit);

  // Fallback for tools without a recorded subcategory or non-generic tags:
  // pick cyclic neighbors within the same primary category so no page is orphaned.
  return tools
    .filter(
      (t) =>
        t.slug !== tool.slug && t.primary_category === tool.primary_category,
    )
    .sort(
      (a, b) =>
        cyclicRank(slugIndex, tool.slug, a.slug, total) -
        cyclicRank(slugIndex, tool.slug, b.slug, total),
    )
    .slice(0, limit);
}
