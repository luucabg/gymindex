import { expect, test, type Locator } from "@playwright/test";

async function expectSameRow(first: Locator, second: Locator) {
  const a = await first.boundingBox();
  const b = await second.boundingBox();
  if (!a || !b) throw new Error("Both items must be visible");
  expect(a.x + a.width).toBeLessThanOrEqual(b.x);
  expect(Math.abs(a.y + a.height / 2 - b.y - b.height / 2)).toBeLessThanOrEqual(1);
}

test("Brand and language choices stay together on narrow screens", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 740 });
  for (const route of ["/es/login", "/en/register", "/pt/invite", "/es/student-invite?token=invalid", "/pt/install"]) {
    const response = await page.goto(route);
    expect(response?.ok(), route).toBe(true);
    await page.evaluate(() => document.fonts.ready);
    const main = page.locator("main");
    await expectSameRow(main.locator(".brand"), main.locator(".app-languages"));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
    if (route.includes("student-invite")) await expect(main.getByRole("alert")).toContainText("no es válido");
  }
});

test("The public demo fits students, fees and actions inside its own panel", async ({ page, isMobile }) => {
  if (isMobile) await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/pt");
  const demo = page.locator(".product-preview");
  const actions = page.locator(".hero-actions .button");
  await expect(actions).toHaveCount(2);
  await page.evaluate(() => document.fonts.ready);
  await expectSameRow(actions.first(), actions.last());
  for (const name of ["Alunos", "Quotas e pagamentos"]) {
    const tab = demo.getByRole("tab", { name, exact: true });
    await tab.focus();
    await page.keyboard.press("Enter");
    await expect(tab).toHaveAttribute("aria-selected", "true");
    const table = demo.locator(".demo-table-wrap");
    await expect(table.locator("tbody tr").first()).toBeVisible();
    expect(await table.evaluate(el => el.scrollWidth - el.clientWidth), name).toBeLessThanOrEqual(1);
  }
});
