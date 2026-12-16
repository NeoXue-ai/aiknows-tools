import test from "node:test";
import assert from "node:assert/strict";
import { getSitemapEntries } from "../lib/sitemap-data";
import { getPublicTools } from "../features/catalog/server";

test("sitemap lastmod only reports dates the catalog actually recorded", async () => {
  const entries = await getSitemapEntries();
  const tools = await getPublicTools();
  const byPath = new Map(
    entries.map((entry) => [new URL(entry.url).pathname, entry]),
  );

  const dated = tools.filter(
    (tool) => tool.editorial?.guide?.checkedAt || tool.published_at,
  );
  assert.ok(dated.length > 0, "expected at least one review-dated tool");

  for (const tool of dated) {
    const entry = byPath.get(`/tools/${tool.slug}`);
    assert.ok(entry, `missing sitemap entry for ${tool.slug}`);
    assert.equal(
      entry.lastModified,
      tool.editorial?.guide?.checkedAt ?? tool.published_at,
    );
  }

  // Undated records stay undated: no build time, no sitemap timestamp.
  for (const tool of tools) {
    if (tool.editorial?.guide?.checkedAt || tool.published_at) continue;
    assert.equal(
      byPath.get(`/tools/${tool.slug}`)?.lastModified,
      undefined,
      `${tool.slug} must not carry an invented lastmod`,
    );
  }

  // Listing and static routes have no recorded change date either.
  for (const entry of entries) {
    if (entry.lastModified === undefined) continue;
    assert.ok(
      new URL(entry.url).pathname.startsWith("/tools/"),
      `${entry.url} is not a dated tool page`,
    );
  }
});

test("sitemap excludes deep pagination routes", async () => {
  const entries = await getSitemapEntries();
  for (const entry of entries) {
    const pathname = new URL(entry.url).pathname;
    assert.doesNotMatch(
      pathname,
      /\/page\/\d+$/,
      `Unexpected paginated URL in sitemap: ${pathname}`,
    );
  }
});
