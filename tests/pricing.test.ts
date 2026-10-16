import test from "node:test";
import assert from "node:assert/strict";
import { estimatePlan, formatMoney } from "../src/lib/pricing.ts";
import { copy } from "../src/content/public-site.ts";

test("Proposed monthly and annual totals include the first location only once", () => {
  assert.deepEqual(estimatePlan(1, false), { first: 4900, additional: 0, total: 4900, members: 500 });
  assert.equal(estimatePlan(3, false).total, 10700);
  assert.equal(estimatePlan(3, true).total, 107000);
  assert.equal(estimatePlan(10, true).members, 5000);
  for (const value of [0, -1, 11, 1.5, NaN, Infinity]) assert.throws(() => estimatePlan(value, false), RangeError);
  assert.match(formatMoney(7800, "es"), /78/);
  assert.match(formatMoney(7800, "en"), /78/);
  assert.equal(formatMoney(7800, "pt"), new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(78));
});

test("Public translations have matching structure and respect editorial constraints", () => {
  const keys = (value: unknown, path = ""): string[] => {
    if (typeof value !== "object" || value === null) return [path];
    return Object.entries(value).flatMap(([key, child]) => keys(child, `${path}.${key}`));
  };
  assert.deepEqual(keys(copy.es), keys(copy.en));
  assert.deepEqual(keys(copy.es), keys(copy.pt));
  assert.doesNotMatch(JSON.stringify(copy), /[\u2014\u00b7\u2192]/u);
  assert.doesNotMatch(JSON.stringify(copy), /GymIndex|Gymindex|GYMINDEX/);
});
