#!/usr/bin/env node
/**
 * Submit canonical URLs from the live sitemap to IndexNow (Bing, Yandex,
 * Seznam, Naver — which also feeds ChatGPT Search discovery).
 *
 * Usage:
 *   node scripts/indexnow.mjs                  # submit all URLs from live sitemap.xml
 *   node scripts/indexnow.mjs --dry-run        # print payload summary without sending
 *   node scripts/indexnow.mjs / /tools /tools/321camera
 */
const HOST = "aiknows.tools";
const KEY = "8f4c2a9e7b1d4f60a3e5c8b2d9f1a704";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const ENDPOINT = "https://api.indexnow.org/indexnow";

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const explicitPaths = args.filter((a) => !a.startsWith("--"));

async function getUrls() {
  if (explicitPaths.length > 0) {
    return explicitPaths.map((p) =>
      p.startsWith("http") ? p : `https://${HOST}${p.startsWith("/") ? p : `/${p}`}`,
    );
  }
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) throw new Error(`Failed to fetch sitemap.xml: ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

const urlList = await getUrls();
console.log(`Prepared ${urlList.length} URLs for IndexNow (${HOST}).`);

if (dryRun) {
  console.log("Dry run — sample URLs:", urlList.slice(0, 10));
  process.exit(0);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList,
};

const response = await fetch(ENDPOINT, {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});

console.log(`IndexNow response: HTTP ${response.status} ${response.statusText}`);
if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
