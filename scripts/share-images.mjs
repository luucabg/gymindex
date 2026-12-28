// Run against the local development site so the cards use the site's font and logo.
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { copy } from "../src/content/public-site.ts";
import { solutions } from "../src/content/solutions.ts";
import { languages } from "../src/lib/public-search.ts";

const directory = "public/images/share";
const local = "http://127.0.0.1:3000";
await mkdir(directory, { recursive: true });
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: "reduce" });
  await page.route("**/*", route => new URL(route.request().url()).origin === local ? route.continue() : route.abort());
  await page.goto(local + "/es");
  await page.locator(".brand-link .brand").waitFor();
  await page.addStyleTag({ content: `
    .share-image { position:fixed; z-index:9999; inset:0; display:grid; align-content:center; background:var(--paper); color:var(--ink); padding:66px; }
    .share-image .brand { position:absolute; top:62px; left:66px; display:flex; gap:12px; font-size:42px; letter-spacing:-.055em; }
    .share-image .brand svg { width:52px; height:52px; }
    .share-image strong { width:600px; font-size:67px; font-weight:730; line-height:1.08; letter-spacing:-.056em; text-wrap:balance; }
    .share-image img { position:absolute; width:595px; height:auto; right:-8px; top:50%; transform:translateY(-50%); }
    .share-image p { position:absolute; bottom:66px; left:66px; font-size:30px; font-weight:660; letter-spacing:-.025em; color:var(--blue); }
  ` });
  await page.evaluate(async () => {
    const card = document.createElement("div");
    const logo = document.querySelector(".brand-link .brand").cloneNode(true);
    const art = new Image();
    art.src = "/images/jiu-jitsu-points-v1.webp";
    card.className = "share-image";
    card.append(logo, document.createElement("strong"), document.createElement("p"), art);
    document.body.append(card);
    await art.decode();
    await document.fonts.ready;
  });
  for (const locale of languages) {
    for (const solution of [undefined, ...solutions]) {
      const t = copy[locale];
      const title = solution ? solution[locale].heading : t.metaTitle.split(" | ")[0];
      const offer = t.trial + " · " + t.conversion.noCard.replace(/\.$/, "");
      await page.evaluate(async ({ locale, title, offer }) => {
        const card = document.querySelector(".share-image");
        card.lang = locale;
        const heading = card.querySelector("strong");
        heading.textContent = title;
        card.querySelector("p").textContent = offer;
        await document.fonts.ready;
        let size = 67;
        heading.style.fontSize = size + "px";
        while (size > 48 && (heading.offsetHeight > 290 || heading.scrollWidth > heading.clientWidth)) {
          heading.style.fontSize = --size + "px";
        }
        if (heading.offsetHeight > 290 || heading.scrollWidth > heading.clientWidth) throw Error(title);
      }, { locale, title, offer });
      await page.locator(".share-image").screenshot({
        path: directory + "/" + locale + "-" + (solution?.key ?? "home") + "-v1.jpg",
        type: "jpeg", quality: 91,
      });
    }
  }
} finally {
  await browser.close();
}
