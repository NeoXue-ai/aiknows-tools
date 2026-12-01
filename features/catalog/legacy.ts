/**
 * Retirement list for tool URLs dropped by the Oct 2026 catalog overhaul.
 *
 * The overhaul replaced a 2,518-entry scraped catalog with 994 curated tools.
 * Every retired URL kept returning 404 with no redirect, so by 2026-12-01 GSC
 * listed 1,752 of them as 404 — 42.7% of all known URLs — and that dead weight
 * is why 470 discovered pages were never crawled.
 *
 * Two outcomes are possible for a retired slug:
 *
 * - `redirect`: the product still exists under a new slug, so 301 preserves
 *   whatever equity the old URL had.
 * - `gone`: the product is genuinely gone, so 410 tells Google to drop the URL
 *   outright instead of re-checking it like a 404.
 *
 * The list is checked in (`data/legacy-tools.json`) and reconciled against the
 * live catalog on every build, so re-adding a tool to `content/tools/`
 * automatically un-retires its old URL. Nothing here may ever 410 a live page —
 * that would hide a real tool from search.
 */

export type LegacyEntry = {
  readonly gone: readonly string[];
  readonly redirects: Readonly<Record<string, string>>;
};

export type LegacyOutcome =
  | { readonly kind: "redirect"; readonly to: string }
  | { readonly kind: "gone" }
  | null;

/**
 * Strip entries that no longer make sense before they reach the edge.
 *
 * A retired slug that is live again must not 410. A redirect whose target is
 * missing (renamed or removed since) would land on a 404, and a redirect whose
 * source is live would shadow the real page — both get dropped.
 */
export function reconcileLegacy(
  entry: LegacyEntry,
  liveSlugs: Iterable<string>,
): { gone: string[]; redirects: Record<string, string> } {
  const live = new Set([...liveSlugs].map(normalize));

  const gone: string[] = [];
  const seen = new Set<string>();
  for (const raw of entry.gone) {
    const slug = normalize(raw);
    if (slug === "" || live.has(slug) || seen.has(slug)) continue;
    seen.add(slug);
    gone.push(slug);
  }

  const redirects: Record<string, string> = {};
  for (const [rawFrom, rawTo] of Object.entries(entry.redirects)) {
    const from = normalize(rawFrom);
    const to = normalize(rawTo);
    if (from === "" || to === "" || live.has(from) || !live.has(to)) continue;
    redirects[from] = to;
  }

  return { gone, redirects };
}

function normalize(slug: string): string {
  return slug.trim().toLowerCase();
}

/**
 * Build the runtime lookup used by `proxy.ts`.
 *
 * Both containers are Maps/Sets on purpose: `redirects["constructor"]` on a
 * plain object returns a function, so a request for `/tools/constructor` would
 * "redirect" to a stringified function. Map lookups have no prototype chain.
 */
export function createLegacyResolver(
  entry: LegacyEntry,
): (slug: string) => LegacyOutcome {
  const gone = new Set(entry.gone);
  const redirects = new Map(Object.entries(entry.redirects));

  return (slug: string): LegacyOutcome => {
    const key = normalize(slug);
    if (key === "") return null;

    const to = redirects.get(key);
    if (to) return { kind: "redirect", to };
    if (gone.has(key)) return { kind: "gone" };
    return null;
  };
}
