import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import {
  createLegacyResolver,
  reconcileLegacy,
  type LegacyEntry,
} from "../features/catalog/legacy";

const entry = (over: Partial<LegacyEntry> = {}): LegacyEntry => ({
  gone: ["retired-a", "retired-b"],
  redirects: { "old-a": "new-a" },
  ...over,
});

const live = ["new-a", "new-b"];

test("a retired slug that is live again is not retired", () => {
  // Otherwise re-adding a tool would 410 its own page — invisible to search
  // while still reachable in the UI.
  const out = reconcileLegacy(entry({ gone: ["retired-a", "new-b"] }), live);
  assert.deepEqual(out.gone, ["retired-a"]);
});

test("redirects are dropped when the target no longer exists", () => {
  // A 301 into a 404 wastes the one hop Google is willing to follow.
  const out = reconcileLegacy(
    entry({ redirects: { "old-a": "new-a", "old-b": "deleted-long-ago" } }),
    live,
  );
  assert.deepEqual(out.redirects, { "old-a": "new-a" });
});

test("redirects are dropped when the source is live", () => {
  // A stale entry must not shadow the real page.
  const out = reconcileLegacy(entry({ redirects: { "new-b": "new-a" } }), live);
  assert.deepEqual(out.redirects, {});
});

test("the same slug listed twice is retired once", () => {
  const out = reconcileLegacy(
    entry({ gone: ["retired-a", "retired-a", " Retired-A "] }),
    live,
  );
  assert.deepEqual(out.gone, ["retired-a"]);
});

test("a redirect wins over the gone list for the same slug", () => {
  // Surviving products appear in both lists; the redirect has to take the hit
  // so their history carries over instead of being dropped.
  const resolve = createLegacyResolver({
    gone: ["old-a"],
    redirects: { "old-a": "new-a" },
  });
  assert.deepEqual(resolve("old-a"), { kind: "redirect", to: "new-a" });
});

test("a retired slug with no successor is gone, not a 404", () => {
  const resolve = createLegacyResolver(entry());
  assert.deepEqual(resolve("retired-b"), { kind: "gone" });
});

test("unknown slugs fall through to the normal route", () => {
  const resolve = createLegacyResolver(entry());
  assert.equal(resolve("some-live-tool"), null);
  assert.equal(resolve(""), null);
});

test("lookup ignores case and surrounding space", () => {
  const resolve = createLegacyResolver(entry());
  assert.deepEqual(resolve("Retired-A"), { kind: "gone" });
  assert.deepEqual(resolve("  retired-a  "), { kind: "gone" });
});

test("Object.prototype keys are not treated as retired slugs", () => {
  // A plain-object lookup would resolve these to inherited members and emit a
  // redirect to "[object Object]".
  const resolve = createLegacyResolver(entry());
  for (const key of [
    "__proto__",
    "constructor",
    "toString",
    "hasOwnProperty",
  ]) {
    assert.equal(resolve(key), null, `${key} resolved unexpectedly`);
  }
});

// The checked-in list has to stay honest: every entry must still be absent from
// the catalog, and every redirect target must still be present in it.
test("data/legacy-tools.json only describes slugs the catalog no longer has", () => {
  const data: LegacyEntry = JSON.parse(
    readFileSync("data/legacy-tools.json", "utf8"),
  );
  const liveSlugs = readdirSync("content/tools")
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.slice(0, -".json".length));

  const reconciled = reconcileLegacy(data, liveSlugs);
  assert.equal(
    reconciled.gone.length,
    data.gone.length,
    "some retired slugs are back in the catalog — drop them from data/legacy-tools.json",
  );
  assert.equal(
    Object.keys(reconciled.redirects).length,
    Object.keys(data.redirects).length,
    "some redirects no longer point at a live tool",
  );
  assert.ok(
    reconciled.gone.length > 2000,
    `expected the full retirement list, got ${reconciled.gone.length}`,
  );
});
