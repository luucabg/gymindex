import { test, expect } from "@playwright/test";
import { emailExamples } from "../fixtures/emails";
import { invitationTemplate } from "../../src/lib/mail/template";

for (const locale of ["es", "en", "pt"]) {
  test(`all ${locale} emails stay readable, with functional links or copyable codes`, async ({ page }, info) => {
    test.setTimeout(60_000);
    const unexpected: string[] = [];
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === "https://gymindex.app" && /^\/images\/email-[a-z]+\.png$/.test(url.pathname) && !url.search) {
        return route.fulfill({ path: `public${url.pathname}` });
      }
      unexpected.push(url.pathname);
      return route.abort();
    });
    const mobile = info.project.name === "mobile";
    const examples = emailExamples(locale);
    for (const { id, html } of examples) {
      await page.setContent(html);
      await expect(page.getByRole("heading", { level: 1 }), id).toBeVisible();
      expect(await page.locator("html").getAttribute("lang"), id).toBe(locale);
      expect(await page.locator("body").innerText(), id).not.toMatch(/{{|PLACEHOLDER|undefined|Invalid Date/);
      expect(await page.locator("img").evaluateAll(images => images.map(img => (img as HTMLImageElement).naturalWidth)), id).toEqual([336, 760]);
      await expect(page.getByRole("img", {name: "gymindex"})).toHaveCount(1);
      expect(await page.locator("img").evaluateAll(images => images.map(img => (img as HTMLImageElement).src))).toEqual([
        "https://gymindex.app/images/email-signature.png", "https://gymindex.app/images/email-weave.png",
      ]);
      const hasCode = id === "code" || id === "reauthentication";
      const link = page.getByRole("link");
      if (hasCode || id === "receipt") {
        await expect(link, id).toHaveCount(0);
        if (hasCode) await expect(page.locator("code"), id).toHaveText(id === "code" ? "051923" : "028415");
      } else {
        await expect(link, id).toHaveCount(1);
        expect((await link.boundingBox())!.height, id).toBeGreaterThanOrEqual(44);
        await page.keyboard.press("Tab");
        await expect(link, id).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), id).toBe(true);
      if (locale === "es" && ["team", "code", "receipt", "trial-final", "confirmation"].includes(id)) {
        await page.screenshot({path: info.outputPath(`${id}.png`), fullPage: true});
      }
    }
    if (mobile) {
      await page.setViewportSize({ width: 320, height: 800 });
      const link = `https://gymindex.app/${locale}/invite?token=synthetic`;
      const long = invitationTemplate(locale, link, "A".repeat(160), "manager", "2027-01-19T17:00:00Z");
      await page.emulateMedia({ colorScheme: "dark" });
      for (const { html } of [long, ...examples]) {
        await page.setContent(html);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        expect(await page.locator("h1").evaluate(h => getComputedStyle(h).color)).toBe("rgb(244, 246, 252)");
        const code = page.locator("code");
        if (await code.count()) expect(await code.evaluate(el => el.getClientRects()[0].height)).toBeLessThan(54);
        // Simulate an inbox that removes embedded CSS and does not load images.
        await page.setContent(html.replace(/<style>[\s\S]*?<\/style>/, "").replace(/src="[^"]*"/g, ""));
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
        await expect(page.getByRole("heading")).toBeVisible();
      }
    }
    expect(unexpected).toEqual([]);
  });
}
