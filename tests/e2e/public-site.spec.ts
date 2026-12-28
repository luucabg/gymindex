import { test, expect, type Page } from "@playwright/test";

async function showLanguageControl(page: Page) {
  const menu = page.locator(".menu-toggle");
  if (await menu.isVisible() && await menu.getAttribute("aria-expanded") === "false") await menu.click();
}

test("Language changes preserve the reading position and Portuguese works throughout", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/es");
  async function changeLanguage(name: string, code: string) {
    await showLanguageControl(page);
    await page.locator(".language-menu summary").evaluate(element => (element as HTMLElement).focus({ preventScroll: true }));
    await page.keyboard.press("Enter");
    await page.getByRole("link", { name, exact: true }).evaluate(element => (element as HTMLElement).focus({ preventScroll: true }));
    await page.keyboard.press("Enter");
    await expect(page.locator("html")).toHaveAttribute("lang", code);
    await expect(page.locator(".language-menu")).not.toHaveAttribute("open");
  }
  for (const [name, code, trial] of [["Português", "pt", "Sem cartão."], ["English", "en", "No card needed."], ["Español", "es", "Sin tarjeta."]]) {
    await changeLanguage(name, code);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
    await expect(page.locator(".hero-price")).toBeVisible();
    await expect(page.locator(".hero-price")).toContainText(trial);
  }
  await showLanguageControl(page);
  await page.locator(".language-menu summary").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Escape");
  await expect(page.locator(".language-menu summary")).toBeFocused();
  await expect(page.locator(".language-menu")).not.toHaveAttribute("open");
  await page.evaluate(() => window.scrollTo({ top: document.querySelector("#planes")!.getBoundingClientRect().top + scrollY - 100, behavior: "instant" }));
  await changeLanguage("Português", "pt");
  await expect.poll(() => page.locator("#pricing-title").evaluate(element => element.getBoundingClientRect().top)).toBeGreaterThan(0);
  await expect.poll(() => page.locator("#pricing-title").evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(500);
  await page.locator("#planes").getByRole("button", { name: "Anual", exact: true }).click();
  await expect(page.locator(".price-amount .sr-only")).toContainText("490");
  await expect(page.locator(".price-amount .sr-only")).toContainText("/ano");
  await expect(page.locator(".annual-savings-card")).toContainText("Poupas");
  const demo = page.locator(".photo-demo");
  await demo.getByRole("button", { name: "Experimentar com esta foto", exact: true }).click();
  await expect(demo.getByText("Simulação interativa", { exact: true })).toBeVisible();
  await expect(demo.getByRole("combobox", { name: /Correspondência por rever/ })).toBeVisible();
  await expect(demo).not.toContainText("Pagamento em falta");
  await page.setViewportSize({ width: 320, height: 844 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
  expect(errors).toEqual([]);
});

test("Public preview, calculator, simulated attendance and language work", async ({ page, isMobile }) => {
  const errors: string[] = [];
  const videoRequests: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    if (new URL(request.url()).pathname.includes("/gymindex-intro-")) videoRequests.push(request.url());
  });
  await page.goto("/es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Tu academia, en un solo lugar.");
  const hero = page.locator(".hero");
  await expect(hero.locator(".hero-eyebrow svg")).toBeVisible();
  await expect(hero.locator(".hero-eyebrow")).toHaveText("Software para academias de artes marciales");
  await expect(hero).not.toContainText(/Team Atlas|piloto|ejemplo privado/i);
  await expect(page.locator("#asistencia")).toContainText("El reconocimiento facial requiere activación");
  const disciplines = hero.getByRole("list", { name: "Disciplinas", exact: true });
  await expect(disciplines.getByRole("listitem")).toHaveCount(11);
  await expect(hero.getByRole("link", { name: "Disciplinas", exact: true })).toHaveCount(0);
  const firstScreen = await hero.evaluate(section => ({
    bottom: section.getBoundingClientRect().bottom,
    viewport: visualViewport?.height ?? innerHeight,
    staging: document.body.matches("[data-payment-staging]"),
  }));
  if (!firstScreen.staging) expect(Math.abs(firstScreen.bottom - firstScreen.viewport)).toBeLessThanOrEqual(2);
  const intro = page.getByRole("dialog", { name: "Conoce gymindex" });
  await expect(hero.getByRole("button", { name: "Ver presentación", exact: true })).toBeVisible();
  await hero.getByRole("link", { name: "Explorar el panel", exact: true }).click();
  await expect(intro).toBeHidden();
  await expect(page).toHaveURL(/#producto$/);
  await expect(page.locator("#showcase-title")).toBeInViewport();
  await expect(page.locator(".photo-demo")).toHaveAttribute("data-stage", "idle");
  expect(videoRequests).toEqual([]);
  const product = page.locator("#producto");
  expect(await disciplines.evaluate(list => {
    const hero = list.closest(".hero")!;
    if (hero.lastElementChild !== list.parentElement || hero.nextElementSibling?.id !== "producto") return false;
    const elements = [list, document.querySelector("#producto")!, document.querySelector("#asistencia")!];
    return elements.slice(1).every((element, index) => Boolean(elements[index].compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING));
  })).toBe(true);
  expect(await disciplines.evaluate(list => {
    const container = list.getBoundingClientRect();
    const items = [...list.children].map(item => item.getBoundingClientRect());
    return items.every(item => {
      const row = items.filter(rect => Math.abs(rect.top - item.top) < 1);
      return Math.abs(Math.min(...row.map(rect => rect.left)) + Math.max(...row.map(rect => rect.right)) - container.left - container.right) < 2;
    });
  })).toBe(true);
  await product.getByRole("tab", { name: "Alumnos", exact: true }).click();
  await product.getByRole("textbox", { name: "Buscar alumno" }).fill("sofia");
  await expect(product.getByText("Sofía Costa")).toBeVisible();
  await product.getByRole("textbox", { name: "Buscar alumno" }).fill("zzzzz");
  await expect(product.getByText("No hay alumnos con esa búsqueda.")).toBeVisible();
  await product.getByRole("combobox", { name: "Sede" }).selectOption("1");
  await expect(product.getByText("Emma Walsh")).toBeVisible();
  await expect(product.getByText("Sofía Costa")).toHaveCount(0);
  await product.getByRole("tab", { name: "Clases y asistencias", exact: true }).click();
  await product.getByRole("button", { name: /BJJ Fundamentals/ }).click();
  await expect(product.getByRole("tabpanel")).toBeFocused();
  await product.getByRole("button", { name: "Marcar presente: Emma Walsh" }).click();
  await expect(product.getByText("1 / 3 presentes")).toBeVisible();
  await product.getByRole("button", { name: "Guardar asistencia" }).click();
  await expect(product.getByRole("status")).toContainText("Lista guardada en la demo");
  await product.getByRole("tab", { name: "Resumen", exact: true }).click();
  await expect(product.locator(".preview-metrics div").filter({ hasText: "Asistencias hoy" })).toContainText("1");
  await product.getByRole("button", { name: "Pasar lista", exact: true }).click();
  await expect(product.getByText("1 / 3 presentes")).toBeVisible();
  await product.getByRole("button", { name: "Marcar ausente: Emma Walsh" }).click();
  await expect(product.getByText("0 / 3 presentes")).toBeVisible();

  const price = page.locator("#planes");
  await price.getByRole("button", { name: "Añadir una sede" }).click();
  await expect(price.locator(".price-amount")).toContainText("78");
  if (isMobile) await price.getByRole("button", { name: "Anual", exact: true }).tap();
  else await price.getByRole("button", { name: "Anual", exact: true }).click();
  await expect(price.locator(".price-amount")).toContainText("780");
  await price.getByRole("button", { name: "Quitar una sede" }).click();
  await expect(price.getByRole("button", { name: "Quitar una sede" })).toBeDisabled();

  const recognition = page.locator("#asistencia");
  await expect(recognition.getByText("Simulación interactiva", { exact: true })).toBeVisible();
  await expect(recognition.getByText("Consultar disponibilidad", { exact: true })).toBeVisible();

  await page.getByRole("tab", { name: "Judo y artes marciales", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Cada grado tiene su recorrido." })).toBeVisible();
  await page.getByText("¿Cómo cambia el precio al añadir sedes?", { exact: true }).click();
  await expect(page.locator("details[open]").filter({ hasText: "La primera sede cuesta 49 €" })).toBeVisible();
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", await page.evaluate(() => document.documentElement.clientWidth));
  await showLanguageControl(page);
  await page.locator(".language-menu summary").click();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Your academy, all in one place.");
  await page.setViewportSize({ width: 320, height: 844 });
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", 320);
  expect(errors).toEqual([]);
});

const videoCopy = [
  { locale: "es", button: "Ver presentación", demo: "Explorar el panel", title: "Conoce gymindex", close: "Cerrar vídeo", error: "No se ha podido cargar el vídeo.", retry: "Volver a cargar" },
  { locale: "en", button: "Watch presentation", demo: "Explore the dashboard", title: "Meet gymindex", close: "Close video", error: "The video could not load.", retry: "Reload video" },
  { locale: "pt", button: "Ver apresentação", demo: "Explorar o painel", title: "Conheça o gymindex", close: "Fechar vídeo", error: "Não foi possível carregar o vídeo.", retry: "Voltar a carregar" },
] as const;
const mediaBase = '/presentations/gymindex-intro-v5-';

for (const { locale, button, demo, title, close } of videoCopy) {
  test(`Introduction video opens in place and plays the ${locale} file from the site`, async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const preOpen: string[] = [];
    page.on("request", request => {
      if (new URL(request.url()).pathname.includes("/gymindex-intro-")) preOpen.push(request.url());
    });
    await page.goto(`/${locale}`);
    const trigger = page.getByRole("button", { name: button, exact: true });
    const dialog = page.getByRole("dialog", { name: title });
    const player = dialog.locator("video");
    const media = mediaBase + locale;
    const video = media + ".mp4";
    await expect(dialog).toBeHidden();
    await expect(page.locator(".hero").getByRole("link", { name: demo, exact: true })).toHaveAttribute("href", "#producto");
    expect(preOpen).toEqual([]);
    await trigger.click();
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("button", { name: close })).toBeFocused();
    await expect(player).toHaveAttribute("src", video);
    await expect(player).toHaveAttribute("poster", media + ".webp");
    await expect(dialog.getByRole("combobox")).toHaveValue(locale);
    await expect(player.locator("track")).toHaveAttribute("srclang", locale === "pt" ? "pt-BR" : locale);
    await expect(player).toHaveJSProperty("paused", true);
    const file = await page.request.get(video, { headers: { Range: "bytes=0-255" } });
    expect(file.status()).toBe(206);
    expect(file.headers()["content-type"]).toContain("video/mp4");
    expect(file.headers()["cache-control"]).toContain("immutable");
    expect(new URL(file.url()).origin).toBe(new URL(page.url()).origin);
    expect((await file.body()).subarray(4, 8).toString("ascii")).toBe("ftyp");
    const captions = await page.request.get(media + ".vtt");
    expect(captions.ok()).toBe(true);
    expect(captions.headers()["content-type"]).toContain("text/vtt");
    expect(await captions.text()).toMatch(/^WEBVTT/);
    // This Chrome channel decodes H.264. Windows WebKit supplies a mock player.
    if (browserName === "chromium") {
      await player.evaluate(async (video: HTMLVideoElement) => {
        video.textTracks[0].mode = "hidden";
        await video.play();
      });
      await expect(player).toHaveJSProperty("videoWidth", 1920);
      await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(.25);
      await expect(player).toHaveJSProperty("videoHeight", 1080);
      await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.textTracks[0].cues?.length ?? 0)).toBe(8);
      await player.evaluate((video: HTMLVideoElement) => {
        video.pause();
        video.currentTime = 12;
        video.textTracks[0].mode = "showing";
      });
      const next = locale === "es" ? "en" : locale === "en" ? "pt" : "es";
      await dialog.getByRole("combobox").selectOption(next);
      await expect(player).toHaveAttribute("src", mediaBase + next + ".mp4");
      await expect(player.locator("track")).toHaveAttribute("src", mediaBase + next + ".vtt");
      await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeCloseTo(12, 1);
      await expect(player).toHaveJSProperty("paused", true);
      await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.textTracks[0].mode)).toBe("showing");
    }
    if (locale === "es") await page.keyboard.press("Escape");
    else await dialog.getByRole("button", { name: close }).click();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
    await expect(page.locator(".intro-video video")).not.toHaveAttribute("src", /./);
    await expect(page.locator(".intro-video video")).toHaveJSProperty("paused", true);
    await trigger.click();
    await expect(player).toHaveAttribute("src", video);
    await expect(dialog.getByRole("combobox")).toHaveValue(locale);
    await expect(player).toHaveJSProperty("currentTime", 0);
    await dialog.getByRole("button", { name: close }).click();
  });
}

test.describe("Direct video playback", () => {
  test.use({ javaScriptEnabled: false });
  test("Introduction video is reachable before client scripts run", async ({ page }) => {
    await page.goto("/pt");
    const request = page.waitForRequest(r => new URL(r.url()).pathname === mediaBase + "pt.mp4" && r.method() === "GET");
    await page.getByRole("button", { name: videoCopy[2].button, exact: true }).click();
    await request;
  });
});

test("Introduction video can be retried or bypassed after a playback error", async ({ page, browserName }) => {
  const { button, title, error, retry } = videoCopy[0];
  let attempts = 0;
  if (browserName === "chromium") {
    await page.route(mediaBase + "es.mp4", route => {
      attempts++;
      return attempts === 1 ? route.abort() : route.continue();
    });
  }
  await page.goto("/es");
  await page.getByRole("button", { name: button, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: title });
  const player = dialog.locator("video");
  // Exercise the failure UI directly when the test player bypasses the network.
  if (browserName === "webkit") await player.dispatchEvent("error");
  await expect(dialog.getByRole("alert")).toContainText(error);
  await dialog.getByRole("button", { name: retry }).click();
  await expect(dialog.getByRole("alert")).toBeHidden();
  if (browserName === "chromium") {
    await expect.poll(() => attempts).toBeGreaterThan(1);
    await expect.poll(() => player.evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(.25);
  }
  await dialog.getByRole("link", { name: "Probar la demo interactiva" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".photo-demo")).toHaveAttribute("data-stage", "review");
});

test("Sports animation can be paused, selected and replayed", async ({ page, isMobile }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/es");
  const hero = page.locator(".hero");
  const sports = hero.getByRole("list", { name: "Disciplinas" });
  const canvas = hero.locator("canvas");
  const painting = () => canvas.evaluate((element: HTMLCanvasElement) => element.toDataURL());
  await expect(canvas).toHaveAttribute("data-painted", "true");
  const initial = await painting();
  const pause = hero.getByRole("button", { name: "Pausar animación" });
  const play = hero.getByRole("button", { name: "Reproducir animación" });
  await expect.poll(painting).not.toBe(initial);
  const judo = sports.getByRole("button", { name: "Judo", exact: true });
  if (isMobile) await judo.click();
  await expect(judo).toHaveAttribute("aria-pressed", "true", { timeout: 8000 });
  await expect(canvas).toHaveAttribute("data-sport", "judo");
  await expect.poll(painting).not.toBe(initial);
  await pause.press("Enter");
  await expect(play).toBeFocused();
  await sports.getByRole("button", { name: "Taekwondo" }).press("Enter");
  await expect(sports.getByRole("button", { name: "Taekwondo" })).toHaveAttribute("aria-pressed", "true");
  await expect(play).toBeVisible();
  await sports.getByRole("button", { name: "Fitness" }).click();
  await expect(sports.getByRole("button", { name: "Fitness" })).toHaveAttribute("aria-pressed", "true");
  await play.press("Enter");
  const resumed = sports.getByRole("button", { name: isMobile ? "Fitness" : "Jiu-jitsu" });
  await expect(resumed).toHaveAttribute("aria-pressed", "true");
  await expect(pause).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(pause).toBeHidden();
  await page.clock.runFor(4000);
  await expect(resumed).toHaveAttribute("aria-pressed", "true");
  await sports.getByRole("button", { name: "Aikido" }).click();
  await expect(sports.getByRole("button", { name: "Aikido" })).toHaveAttribute("aria-pressed", "true");
  await expect(canvas).toHaveAttribute("data-sport", "aikido");
  const still = await painting();
  await page.clock.runFor(900);
  expect(await painting()).toBe(still);
});

test("Sports points pause under the video and outside the viewport", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const fill = CanvasRenderingContext2D.prototype.fill;
    CanvasRenderingContext2D.prototype.fill = function (...args: unknown[]) {
      if (this.canvas.matches(".sport-illustration canvas")) {
        this.canvas.dataset.draws = String(Number(this.canvas.dataset.draws || 0) + 1);
      }
      Reflect.apply(fill, this, args);
    };
  });
  await page.goto("/es");
  const hero = page.locator(".sport-illustration");
  const canvas = hero.locator("canvas");
  await expect(canvas).toHaveAttribute("data-sport", "jiu-jitsu");
  const draws = () => canvas.evaluate(element => Number(element.getAttribute("data-draws")));
  const frames = await draws();
  await expect.poll(draws).toBeGreaterThan(frames);
  await page.clock.install();
  await page.getByRole("button", { name: videoCopy[0].button, exact: true }).click();
  const dialog = page.getByRole("dialog", { name: videoCopy[0].title });
  await expect(dialog).toBeVisible();
  await page.clock.runFor(180);
  const covered = await draws();
  await page.clock.runFor(700);
  expect(await draws()).toBe(covered);
  await dialog.getByRole("button", { name: videoCopy[0].close }).click();
  await expect.poll(draws).toBeGreaterThan(covered);
  await page.locator("#planes").scrollIntoViewIfNeeded();
  await expect(canvas).not.toBeInViewport();
  await page.clock.runFor(180);
  const outside = await draws();
  await page.clock.runFor(700);
  expect(await draws()).toBe(outside);
});

test("Compact sports animation downloads only the visible and selected disciplines", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  const clips = new Set<string>();
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/sports/")) clips.add(path);
  });
  await page.goto("/es");
  const canvas = page.locator(".sport-illustration canvas");
  await expect(canvas).toHaveAttribute("data-sport", "jiu-jitsu");
  await page.clock.runFor(4500);
  expect([...clips]).toEqual(["/sports/jiu-jitsu-v1.webp"]);
  await page.getByRole("list", { name: "Disciplinas", exact: true }).getByRole("button", { name: "Judo", exact: true }).click();
  await expect(canvas).toHaveAttribute("data-sport", "judo");
  await page.clock.runFor(2000);
  expect([...clips]).toEqual(["/sports/jiu-jitsu-v1.webp", "/sports/judo-v1.webp"]);
});

test("Availability opens in-page with copy and webmail options", async ({ page, context }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Clipboard blocked")) },
    });
  });
  await context.route("https://mail.google.com/**", route => route.fulfill({ body: "Webmail destination" }));
  await page.goto("/es");
  const contact = page.locator(".photo-contact");
  const address = contact.getByText("soporte@gymindex.app", { exact: true });
  await expect(address).toBeHidden();
  const open = contact.getByText("Consultar disponibilidad", { exact: true });
  await open.press("Enter");
  await expect(address).toBeVisible();
  await contact.getByRole("button", { name: "Copiar correo" }).click();
  await expect(address).toBeFocused();
  await expect(contact.getByRole("status")).toHaveText("Puedes copiar la dirección seleccionada.");
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("soporte@gymindex.app");
  const [gmail] = await Promise.all([context.waitForEvent("page"), contact.getByRole("link", { name: "Abrir Gmail" }).click()]);
  await gmail.waitForLoadState();
  const compose = new URL(gmail.url());
  expect(compose.origin).toBe("https://mail.google.com");
  expect(compose.searchParams.get("to")).toBe("soporte@gymindex.app");
  expect(compose.searchParams.get("su")).toBe("Asistencia por foto");
  await gmail.close();
  await open.press("Enter");
  await expect(address).toBeHidden();
});

test("Keyboard navigation and reduced motion preserve all content", async ({ page, isMobile }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/es");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Saltar al contenido" })).toBeFocused();
  await page.keyboard.press("Enter");
  if (isMobile) {
    await page.getByRole("button", { name: "Abrir menú" }).tap();
    await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Abrir menú" })).toBeFocused();
    await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeHidden();
  }
  const overview = page.locator("#producto").getByRole("tab", { name: "Resumen", exact: true });
  await overview.focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#producto").getByRole("tab", { name: "Alumnos", exact: true })).toBeFocused();
  await expect(page.locator("#producto").getByRole("tab", { name: "Alumnos", exact: true })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".hero h1 > span").first()).toHaveCSS("animation-name", "none");
  await expect(page.locator(".product-preview")).toHaveCSS("transform", "none");
  await expect(page.getByRole("button", { name: "Pausar animación del titular" })).toHaveCount(0);
  await expect(page.locator(".hero h1")).toHaveText("Tu academia, en un solo lugar.");
  expect(errors).toEqual([]);
});

test('preview follows current modules, student details, weekly schedule and independent locations',async({page})=>{
 await page.goto('/es');const product=page.locator('#producto');
 const image=page.locator('.hero-photo img');await expect(image).toHaveAttribute('srcset',/tatami-progress-480-v1.webp 480w/);
 expect(await image.evaluate((img:HTMLImageElement)=>img.currentSrc)).not.toContain('/_next/image');
 await product.getByRole('tab',{name:'Alumnos',exact:true}).click();
 await product.getByRole('button',{name:'Lucas Martín',exact:true}).click();
 await expect(product.getByRole('heading',{name:'Lucas Martín',exact:true})).toBeVisible();
 await expect(product.getByText('Historial de asistencia',{exact:true})).toBeVisible();
 await product.getByRole('button',{name:'Volver a alumnos',exact:true}).click();
 await product.getByRole('tab',{name:'Clases y asistencias',exact:true}).click();
 await product.getByRole('button',{name:'Horario semanal',exact:true}).click();
 await expect(product.getByRole('heading',{name:'Horario semanal',exact:true})).toBeVisible();
 await expect(product.getByText('viernes',{exact:true})).toHaveCount(3);
 await expect(product.getByText('lunes',{exact:true})).toBeVisible();
 await product.getByRole('tab',{name:'Fotos de clase',exact:true}).click();
 await product.getByRole('button',{name:/Foto recibida/}).click();
 await expect(product.getByRole('img',{name:'Foto ficticia de una clase de BJJ'})).toBeVisible();
 await product.getByRole('tab',{name:'Material y ventas',exact:true}).click();
 await expect(product.getByRole('heading',{name:'Disponible ahora'})).toBeVisible();
 await product.getByRole('tab',{name:'Informes',exact:true}).click();
 await expect(product.getByText('Cuotas netas',{exact:true})).toBeVisible();
 await product.getByRole('tab',{name:'Configuración',exact:true}).click();
 await product.getByText('Deportes',{exact:true}).click();
 await expect(product.getByText('BJJ, Judo, Muay Thai',{exact:true})).toBeVisible();
 await product.getByRole('tab',{name:'Portal del alumno',exact:true}).click();
 await product.getByText('Mis asistencias',{exact:true}).click();
 await expect(product.getByText('Presente',{exact:true}).first()).toBeVisible();
 await product.getByRole('tab',{name:'Sedes y personal',exact:true}).click();
 await product.getByRole('button',{name:/Atlas Cork/}).click();
 await expect(product.getByRole('combobox',{name:'Sede',exact:true})).toHaveValue('1');
 await product.getByRole('tab',{name:'Alumnos',exact:true}).click();
 await expect(product.getByRole('button',{name:'Emma Walsh',exact:true})).toBeVisible();
 await expect(product.getByRole('button',{name:'Lucas Martín',exact:true})).toHaveCount(0);
});


test("Product tabs keep the page fixed and show actual grades, attendance and fee balances", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator(".product-preview")).toHaveCount(1);
  const product = page.locator("#producto");
  await product.scrollIntoViewIfNeeded();
  const geometry = () => page.evaluate(() => ({
    height: document.documentElement.scrollHeight,
    frame: document.querySelector(".product-preview")!.getBoundingClientRect().height,
    next: document.querySelector("#academias")!.getBoundingClientRect().top + scrollY,
  }));
  const before = await geometry();
  for (const name of ["Alumnos", "Clases y asistencias", "Cuotas y cobros", "Sedes y personal", "Resumen"]) {
    await product.getByRole("tab", { name, exact: true }).click();
    await expect(product.getByRole("tab", { name, exact: true })).toHaveAttribute("aria-selected", "true");
    expect(await geometry()).toEqual(before);
  }
  await product.getByRole("tab", { name: "Alumnos", exact: true }).click();
  await expect(product.getByRole("columnheader", { name: "Grado", exact: true })).toBeVisible();
  await expect(product.getByText("Grado: Azul", { exact: true })).toHaveCount(1);
  await product.getByRole("tab", { name: "Cuotas y cobros", exact: true }).click();
  await expect(product.getByRole("columnheader", { name: "Pendiente" })).toBeVisible();
  await expect(product.getByText("Pago: 1 oct", { exact: true })).toBeVisible();
  await expect(product.getByText("Sin abonar", { exact: false })).toBeVisible();
  await expect(page.locator("body")).not.toContainText("Producto en desarrollo");
  await expect(page.locator("body")).not.toContainText("Datos ficticios. Los cambios no se guardan.");
});

test("Headline has no pause control and pricing calculates annual savings for all locations", async ({ page, isMobile }) => {
  await page.goto("/es");
  await expect(page.locator(".headline-wrap button")).toHaveCount(0);

  const price = page.locator("#planes");
  const tap = async (name: string) => {
    const button = price.getByRole("button", { name, exact: true });
    if (isMobile) await button.tap(); else await button.click();
  };
  for (let index = 1; index < 10; index++) await tap("Añadir una sede");
  await expect(price.getByRole("button", { name: "Añadir una sede" })).toBeDisabled();
  await tap("Anual");
  await expect(price.locator(".price-amount .sr-only")).toContainText("3100");
  await expect(price.locator(".annual-savings-card")).toContainText("620");
  await expect(price.locator(".member-capacity")).toContainText("5000");
  await expect(page.locator("body")).toHaveJSProperty("scrollWidth", await page.evaluate(() => document.documentElement.clientWidth));
  await tap("Mensual");
  await expect(price.locator(".price-amount .sr-only")).toContainText("310");
});

test("Photo demo animates the capture, lets the teacher correct and never uploads", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.clock.install();
  await page.goto("/es");
  const demo = page.locator(".photo-demo");
  const photo = demo.getByRole("img", { name: "Foto ficticia de un grupo de jiu-jitsu en el tatami" });
  const requests: string[] = [];
  page.on("request", request => { if (request.method() !== "GET" || new URL(request.url()).pathname.startsWith("/api/")) requests.push(request.url()); });
  await expect(demo.getByText("Simulación interactiva", { exact: true })).toBeVisible();
  await expect(demo.locator('input[type="file"]')).toHaveCount(0);
  const start = demo.getByRole("button", { name: "Probar con esta foto" });
  await expect(demo.getByRole("combobox")).toHaveCount(0);
  // Keep the short capture and scan frames observable even on slow mobile runners.
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now()) + 60_000));
  await start.click();
  await expect(demo.locator(".capture-phone svg")).toBeVisible();
  await expect(demo.getByRole("button", { name: "Tomando la foto…" })).toHaveAttribute("aria-disabled", "true");
  await page.clock.fastForward(1_200);
  await expect(demo.locator(".capture-scan")).toBeVisible();
  await page.clock.resume();
  await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1672);
  await expect(demo.locator(".demo-face")).toHaveCount(3);
  await expect(demo).toHaveAttribute("data-stage", "review");
  await expect(demo.locator(".capture-result-heading")).toBeFocused();
  await expect(demo.locator(".capture-result-heading")).toBeInViewport();
  await expect(demo).not.toContainText(/cuotas|euros|€/i);
  const confirm = demo.getByRole("button", { name: "Confirmar asistencia" });
  await expect(confirm).toBeDisabled();
  await demo.getByRole("combobox", { name: /Sin coincidencia/ }).selectOption("ignore");
  const correction = demo.getByRole("combobox", { name: /Coincidencia por revisar/ });
  await correction.selectOption("Aina Lago");
  await expect(demo.getByRole("alert")).toContainText("Cada alumno puede aparecer una vez");
  await expect(confirm).toBeDisabled();
  await correction.selectOption("Marta Serra");
  await demo.getByRole("combobox", { name: "Añadir una presencia manual" }).selectOption("Leo Vidal");
  await confirm.click();
  await expect(demo.getByRole("status")).toContainText("Asistencia confirmada");
  await expect(demo.getByRole("listitem")).toHaveText(["Aina Lago", "Marta Serra", "Leo Vidal"]);
  await expect(demo).toContainText("Quien no está en esta lista sigue sin registro.");
  await demo.getByRole("button", { name: "Volver a probar" }).click();
  await expect(start).toBeFocused();
  await expect(demo.locator(".demo-face")).toHaveCount(0);
  await start.click();
  await expect(demo.getByRole("combobox")).toHaveCount(4);
  for (const choice of await demo.getByRole("combobox").all()) {
    if (await choice.locator('option[value="ignore"]').count()) await choice.selectOption("ignore");
  }
  await confirm.click();
  await expect(demo.getByText("Ninguna presencia registrada.")).toBeVisible();
  await expect(demo.getByRole("listitem")).toHaveCount(0);
  expect(requests).toEqual([]);

  const isolated = await browser.newContext({ serviceWorkers: "block" });
  const fresh = await isolated.newPage();
  const retry = fresh.locator(".photo-demo");
  const retryButton = retry.getByRole("button", { name: "Probar con esta foto" });
  const imagePath = "**/images/class-team.webp";
  let failedDownloads = 0;
  await fresh.route(imagePath, route => { failedDownloads++; return route.abort(); });
  try {
    await fresh.goto(new URL("/es", baseURL).href);
    await retryButton.click();
    await expect(retry.getByRole("alert")).toContainText("No se ha cargado la foto");
    expect(failedDownloads).toBeGreaterThan(0);
    await fresh.unroute(imagePath);
    await retryButton.click();
    await expect(retry).toHaveAttribute("data-stage", "review");
  } finally {
    await isolated.close();
  }
});

test("Reduced motion opens photo results without a flash or moving phone", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/es");
  await expect(page.getByRole("button", { name: "Pausar animación" })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const demo = page.locator(".photo-demo");
  await demo.getByRole("button", { name: "Probar con esta foto" }).press("Enter");
  await expect(demo).toHaveAttribute("data-stage", "review");
  await expect(demo.locator(".capture-phone, .capture-flash, .capture-scan")).toHaveCount(0);
  await expect(demo.locator(".demo-face")).toHaveCount(3);
  await expect(demo.getByRole("combobox")).toHaveCount(4);
});

test("Solution pages open the right task, retain language context and reach registration", async ({ page }) => {
  await page.goto("/es");
  const solutions = page.locator(".solution-links");
  await expect(solutions.getByRole("link")).toHaveCount(6);
  await solutions.getByRole("link", { name: "Cuotas y cobros" }).click();
  await expect(page).toHaveURL(/\/es\/control-cuotas-academias$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Controla las cuotas pendientes");
  const demo = page.locator("#producto");
  await page.locator(".solution-actions a[href='#producto']").click();
  await expect(demo.getByRole("tab", { selected: true })).toHaveAttribute("id", /-payments$/);
  await demo.getByRole("button", { name: "Pendiente", exact: true }).click();
  await expect(demo.locator("tbody tr")).toHaveCount(1);
  await expect(demo.locator("tbody")).toContainText("Álex Vidal");
  await showLanguageControl(page);
  await page.locator(".language-menu summary").click();
  await page.getByRole("link", { name: "English", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/academy-fee-tracking$/);
  await expect(page).toHaveTitle(/Membership fee tracking/);
  await expect(demo.getByRole("tab", { selected: true })).toHaveAttribute("id", /-payments$/);
  await solutions.getByRole("link", { name: "Class attendance" }).click();
  await expect(page).toHaveURL(/\/en\/gym-attendance-tracking$/);
  const mark = demo.getByRole("button", { name: "Mark present: Lucas Martín" });
  await mark.focus();
  await page.keyboard.press("Enter");
  await demo.getByRole("button", { name: "Save attendance" }).click();
  await expect(demo.getByText("Register saved in the demo")).toBeVisible();
  await page.locator(".solution-intro a[href='/en/register']").click();
  await expect(page.locator("input[name=email]")).toBeVisible();
  await expect(page.locator("meta[name=robots]")).toHaveCount(1);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
});
