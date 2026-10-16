import { expect, test } from "@playwright/test";

for (const [locale, label] of [["es", "Iniciar sesión"], ["en", "Sign in"], ["pt", "Iniciar sessão"]]) {
  test(`Public login stays visible and opens the real form in ${locale}`, async ({ page, isMobile }) => {
    await page.goto(`/${locale}`);
    const header = page.getByRole("banner");
    const login = header.getByRole("link", { name: label, exact: true });
    await expect(login).toHaveCount(1);
    await expect(login).toBeInViewport();
    await expect(header.getByRole("link", { name: /Explor/ })).toHaveCount(0);
    const box = (await login.boundingBox())!;
    expect(box.height).toBeGreaterThanOrEqual(44);
    if (isMobile) await expect(header.getByRole("button")).toHaveAttribute("aria-expanded", "false");

    await page.evaluate(() => window.scrollTo({ top: 1400, behavior: "instant" }));
    await expect(login).toBeInViewport();
    if (isMobile) {
      await login.tap();
    } else {
      // Follow the page's actual tab order, without focusing the link programmatically.
      for (let index = 0; index < 12; index++) {
        await page.keyboard.press("Tab");
        if (await login.evaluate(element => element === document.activeElement)) break;
      }
      await expect(login).toBeFocused();
      await page.keyboard.press("Enter");
    }
    await expect(page).toHaveURL(new RegExp(`/${locale}/login$`));
    await expect(page.locator('.auth-panel input[name="email"]').first()).toBeVisible();
    await expect(page.locator('input[autocomplete="current-password"]')).toBeVisible();
  });
}

test("Small-screen navigation keeps login reachable and language controls usable", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/es");
  const header = page.getByRole("banner");
  const menu = header.getByRole("button");
  const language = header.locator(".language-menu summary");
  await expect(header.getByRole("link", { name: "Iniciar sesión", exact: true })).toBeInViewport();
  await menu.click();
  await language.click();
  await expect(header.getByRole("link", { name: "Português", exact: true })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(language).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await menu.click();
  await language.click();
  await header.getByRole("link", { name: "Português", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "pt");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  const login = header.getByRole("link", { name: "Iniciar sessão", exact: true });
  await expect(login).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  const loginBox = (await login.boundingBox())!;
  const menuBox = (await menu.boundingBox())!;
  expect(loginBox.x + loginBox.width).toBeLessThanOrEqual(menuBox.x);
  await login.click();
  await expect(page).toHaveURL(/\/pt\/login$/);
});
