import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { isPublicProduction, languageUrls, languages, origin, publicMetadata, publicPath, publicSitemap, searchGraph } from "../src/lib/public-search.ts";
import { findSolution, solutions } from "../src/content/solutions.ts";

test("Only the dedicated production site is eligible for indexing", () => {
  const prod = { APP_ENV: "production", APP_URL: origin, VERCEL: "1", VERCEL_ENV: "production" };
  assert.equal(isPublicProduction(prod), true);
  assert.equal(isPublicProduction({}), false);
  assert.equal(isPublicProduction({ ...prod, APP_ENV: "staging" }), false);
  assert.equal(isPublicProduction({ ...prod, APP_URL: "https://staging.gymindex.app" }), false);
  assert.equal(isPublicProduction({ ...prod, VERCEL_ENV: "preview" }), false);
  assert.equal(isPublicProduction({ ...prod, APP_URL: origin + ".example.org" }), false);
});

test("Public search entries are reciprocal translations and never include account routes", () => {
  const entries = publicSitemap();
  const urls = new Set(entries.map(row => row.url));
  assert.equal(urls.size, (solutions.length + 1) * languages.length);
  assert.equal(entries.length, urls.size);
  for (const entry of entries) {
    const url = new URL(entry.url);
    assert.equal(url.origin, origin);
    assert.equal(url.search + url.hash, "");
    const [, locale, slug, ...rest] = url.pathname.split("/");
    assert.equal(rest.length, 0);
    const language = languages.find(l => l === locale);
    assert.ok(language);
    const item = slug ? findSolution(language, slug) : undefined;
    if (slug) {
      assert.ok(item);
      assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)+$/);
      assert.doesNotMatch(slug, /^(app|platform|training|login|register|invite|pay|consent)$/);
    }
    const group = languageUrls(item);
    assert.equal(group["x-default"], group.es);
    assert.deepEqual(entry.alternates?.languages, group);
    for (const alternate of Object.values(group)) {
      assert.deepEqual(entries.find(row => row.url === alternate)?.alternates, entry.alternates);
    }
  }
  assert.equal(findSolution("es", "gym-attendance-tracking"), undefined);
});

test("Every public page has a distinct title, description, share image and matching structured data", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  const cards = new Set<string>();
  for (const item of [undefined, ...solutions]) {
    for (const l of languages) {
      const md = publicMetadata(l, item);
      assert.ok(typeof md.title === "string" && md.title.includes("gymindex"));
      assert.ok(md.description);
      const graph = searchGraph(l, item);
      const page = graph["@graph"].find(node => node["@type"] === "WebPage");
      assert.ok(page && "image" in page);
      assert.equal(page.url, origin + publicPath(l, item));
      assert.equal(page.name, md.title);
      assert.equal(page.description, md.description);
      assert.equal(page.inLanguage, l);
      assert.ok(existsSync("public" + new URL(page.image).pathname));
      assert.equal(graph["@graph"].some(node => node["@type"] === "BreadcrumbList"), !!item);
      titles.add(md.title);
      descriptions.add(md.description);
      cards.add(page.image);
    }
  }
  for (const set of [titles, descriptions, cards]) assert.equal(set.size, publicSitemap().length);
});
