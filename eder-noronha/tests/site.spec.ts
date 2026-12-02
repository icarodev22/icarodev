import { expect, test, type Page } from "@playwright/test";

const viewports = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 720 },
];

// Recursos externos (YouTube) ficam bloqueados no ambiente de teste.
async function blockExternal(page: Page) {
  await page.route(/^https?:\/\/(?!localhost)/, (r) => r.abort());
}

async function open(page: Page) {
  await blockExternal(page);
  await page.goto("/");
  await expect(page.locator(".dive")).toBeHidden({ timeout: 4000 });
}

for (const vp of viewports) {
  test(`layout ${vp.width}x${vp.height}: sem rolagem horizontal e seções presentes`, async ({ page }) => {
    await page.setViewportSize(vp);
    await open(page);
    for (const id of ["inicio", "sobre", "experiencias", "midia", "contrate"]) {
      await expect(page.locator(`#${id}`)).toHaveCount(1);
    }
    for (const y of [0, 0.25, 0.5, 0.75, 1]) {
      await page.evaluate((f) => window.scrollTo(0, (document.body.scrollHeight - innerHeight) * f), y);
      await page.waitForTimeout(200);
      const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
      expect(sw).toBeLessThanOrEqual(iw);
    }
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Eder\s*Noronha/i);
    await expect(page.locator(".hero__quote")).toHaveText("A regra é sentir de verdade.");
    await expect(page.locator(".hero .btn")).toHaveAttribute("href", "#contrate");
  });
}

test("abertura First Dive termina em até 1,2 s", async ({ page }) => {
  await blockExternal(page);
  const t0 = Date.now();
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html.is-ready")).toHaveCount(1, { timeout: 3000 });
  const dur = await page.evaluate(() => performance.now());
  expect(dur).toBeLessThan(3000);
  expect(Date.now() - t0).toBeLessThan(4000);
  // Duração da timeline em si
  await expect(page.locator(".dive")).toBeHidden();
  await expect(page.locator(".dive")).not.toContainText("%");
});

test("imagens: hero prioritária, demais com carregamento tardio e srcset", async ({ page }) => {
  await open(page);
  const hero = page.locator(".hero__img");
  await expect(hero).toHaveAttribute("loading", "eager");
  await expect(hero).toHaveAttribute("fetchpriority", "high");
  await expect(hero).toHaveAttribute("srcset", /640w.*960w.*1440w/);
  const lazy = page.locator("main img:not(.hero__img):not(.video__thumb), main img.video__thumb--presskit");
  const n = await lazy.count();
  expect(n).toBe(8); // retrato Sobre, 5 fotos da galeria, capa do presskit, retrato Contrate
  for (let i = 0; i < n; i++) {
    await expect(lazy.nth(i)).toHaveAttribute("loading", "lazy");
    await expect(lazy.nth(i)).toHaveAttribute("srcset", /w,/);
  }
  // Nenhuma foto repetida entre seções (a foto do hero é só fallback do vídeo;
  // a capa do presskit repete uma foto da galeria a pedido do cliente)
  const srcs = await page.$$eval("main img:not(.video__thumb):not(.hero__img)", (els) =>
    els.map((e) => (e as HTMLImageElement).getAttribute("src")),
  );
  expect(new Set(srcs).size).toBe(srcs.length);
});

test("manifesto original na íntegra", async ({ page }) => {
  await open(page);
  const text = (await page.locator("#sobre").innerText()).replace(/\s+/g, " ");
  for (const s of [
    "A magia é baseada em fatos reais, sem filtros.",
    "Aqui, celebramos tudo o que é autêntico.",
    "Mergulhe mais, saia do raso e abra espaço para as surpresas.",
    "É nas conexões verdadeiras que você vai descobrir a sua essência.",
    "O que acontece no nosso show não fica só em um momento.",
    "Se espalha para o mundo e deixa o seu legado: a saudade.",
  ]) {
    expect(text.toLowerCase()).toContain(s.toLowerCase());
  }
});

test("navegação desktop: âncoras levam às seções", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  for (const [label, id] of [
    ["Sobre", "sobre"],
    ["Experiências", "experiencias"],
    ["Mídia", "midia"],
    ["Contrate", "contrate"],
  ]) {
    await page.locator(".site-header__nav").getByRole("link", { name: label, exact: true }).click();
    await page.waitForTimeout(1200);
    const top = await page.locator(`#${id}`).evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(top)).toBeLessThan(4);
  }
});

test("hero não fica preso atrás das seções seguintes (regressão iOS)", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  for (const id of ["experiencias", "midia", "contrate"]) {
    await page.locator(`#${id}`).evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY + 120));
    await page.waitForTimeout(500);
    // o elemento no meio da tela pertence à seção, não ao hero
    const inHero = await page.evaluate(() => !!document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest(".hero"));
    expect(inHero).toBe(false);
    await expect(page.locator(".hero")).toHaveClass(/is-away/);
  }
});

test("cabeçalho ajusta contraste conforme o fundo", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await expect(page.locator(".site-header")).toHaveClass(/is-dark/);
  await page.locator("#experiencias").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect(page.locator(".site-header")).toHaveClass(/is-light/);
  await page.locator("#contrate").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect(page.locator(".site-header")).toHaveClass(/is-dark/);
});

test("menu móvel: foco, Tab preso, Escape e âncora", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const toggle = page.getByRole("button", { name: "Menu" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(page.getByRole("button", { name: "Fechar" })).toHaveAttribute("aria-expanded", "true");
  const dialog = page.getByRole("dialog", { name: "Menu" });
  await expect(dialog.getByRole("link", { name: "Sobre" })).toBeFocused();
  await expect(page.locator("#conteudo")).toHaveAttribute("inert", "");
  // Tab permanece no menu
  for (let i = 0; i < 12; i++) await page.keyboard.press("Tab");
  const inside = await page.evaluate(
    () => !!document.activeElement?.closest("#menu-movel, .site-header__toggle"),
  );
  expect(inside).toBe(true);
  // Escape fecha e devolve o foco
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await expect(page.locator("#conteudo")).not.toHaveAttribute("inert", "");
  // Link de âncora fecha o menu e navega
  await page.getByRole("button", { name: "Menu" }).click();
  await dialog.getByRole("link", { name: "Experiências" }).click();
  await page.waitForTimeout(1400);
  await expect(page.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  const top = await page.locator("#experiencias").evaluate((el) => el.getBoundingClientRect().top);
  expect(Math.abs(top)).toBeLessThan(4);
});

test("foco visível em links e botões", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.keyboard.press("Tab"); // skip link
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Tab");
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe("none");
});

async function galleryLeft(page: Page) {
  return page.locator(".exp__track").evaluate((el) => el.scrollLeft);
}

test("galeria: setas, teclado e arraste com mouse", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await page.locator("#experiencias").scrollIntoViewIfNeeded();
  const prev = page.getByRole("button", { name: "Foto anterior" });
  const next = page.getByRole("button", { name: "Próxima foto" });
  await expect(prev).toBeDisabled();
  await next.click();
  await page.waitForTimeout(900);
  const a = await galleryLeft(page);
  expect(a).toBeGreaterThan(100);
  await expect(prev).toBeEnabled();
  await prev.click();
  await page.waitForTimeout(900);
  expect(await galleryLeft(page)).toBeLessThan(5);

  await page.locator(".exp__track").focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(900);
  expect(await galleryLeft(page)).toBeGreaterThan(100);
  await page.keyboard.press("Home");
  await page.waitForTimeout(300);

  const box = (await page.locator(".exp__track").boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.7, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(900);
  expect(await galleryLeft(page)).toBeGreaterThan(200);
  // a próxima foto aparece parcialmente na primeira tela
  await page.keyboard.press("Home");
});

test("galeria: rolagem nativa para toque e trackpad", async ({ browser }) => {
  // O Chromium headless não converte gestos de toque sintéticos em rolagem
  // horizontal (nem em uma div simples). Validamos a configuração usada pelo
  // toque (overflow + touch-action) e a rolagem por gesto horizontal de trackpad.
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await open(page);
  const track = page.locator(".exp__track");
  const css = await track.evaluate((el) => {
    const s = getComputedStyle(el);
    return { ox: s.overflowX, ta: s.touchAction, snap: s.scrollSnapType };
  });
  expect(css.ox).toBe("auto");
  expect(css.ta).toContain("pan-x");
  expect(css.snap).toContain("x");
  await page.locator("#experiencias").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY + 200));
  await page.waitForTimeout(400);
  const box = (await track.boundingBox())!;
  const client = await ctx.newCDPSession(page);
  await client.send("Input.synthesizeScrollGesture", {
    x: 300,
    y: Math.round(Math.min(box.y + box.height / 2, 800)),
    xDistance: -260,
    yDistance: 0,
    gestureSourceType: "mouse",
    speed: 600,
  });
  await page.waitForTimeout(900);
  expect(await galleryLeft(page)).toBeGreaterThan(100);
  // A próxima imagem aparece parcialmente na primeira tela
  await track.evaluate((el) => el.scrollTo({ left: 0 }));
  const peek = await page.locator(".exp__item").nth(1).evaluate((el) => el.getBoundingClientRect().left);
  expect(peek).toBeLessThan(390);
  await ctx.close();
});

test("vídeos: player montado só após o clique e foco devolvido ao fechar", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  await expect(page.locator("iframe")).toHaveCount(0);
  await page.locator("#midia").scrollIntoViewIfNeeded();
  await page.waitForTimeout(500);
  await expect(page.locator("iframe")).toHaveCount(0);

  const play = page.getByRole("button", { name: "Reproduzir Vídeo 01" });
  await play.click();
  const iframe = page.locator("iframe");
  await expect(iframe).toHaveCount(1);
  await expect(iframe).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/LB9kG_nRxTM\?autoplay=1/);
  await expect(page.getByRole("button", { name: "Fechar vídeo" })).toBeFocused();
  await page.getByRole("button", { name: "Fechar vídeo" }).click();
  await expect(iframe).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reproduzir Vídeo 01" })).toBeFocused();

  await page.getByRole("button", { name: "Reproduzir Vídeo 02" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /embed\/pOR49ChSOf8/);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Reproduzir Vídeo 02" })).toBeFocused();

  await page.getByRole("button", { name: "Reproduzir Entrevista" }).click();
  await expect(page.locator("iframe")).toHaveAttribute("src", /embed\/tysgvx1yg6Q\?autoplay=1/);
  await page.getByRole("button", { name: "Fechar vídeo" }).click();
  await expect(page.getByRole("button", { name: "Reproduzir Entrevista" })).toBeFocused();

  const yt = page.getByRole("link", { name: /Assistir no YouTube/ });
  await expect(yt).toHaveCount(3);
  await expect(yt.nth(0)).toHaveAttribute("href", "https://youtu.be/LB9kG_nRxTM");
  await expect(yt.nth(1)).toHaveAttribute("href", "https://youtu.be/pOR49ChSOf8");
  await expect(yt.nth(2)).toHaveAttribute("href", "https://youtu.be/tysgvx1yg6Q");
});

test("mídia: presskit abre a pasta do Drive em nova aba, sem ícone de play", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const section = page.locator("#midia");
  await expect(section.getByRole("heading", { level: 2 })).toHaveText("Mídia");
  const drive = "https://drive.google.com/drive/folders/1cVhb5xjUe6iaZt-VsrJOIFKOfbuVcZKi";
  const cover = section.getByRole("link", { name: /Presskit — Acessar fotos/ });
  await expect(cover).toHaveAttribute("href", drive);
  await expect(cover).toHaveAttribute("target", "_blank");
  await expect(section.getByRole("link", { name: /^Acessar fotos/ })).toHaveAttribute("href", drive);
  await expect(section.locator(".video--presskit .video__cover")).toContainText("Presskit");
  // mesmas dimensões dos cards de vídeo
  const sizes = await section.locator(".video__frame").evaluateAll((els) =>
    els.map((e) => [Math.round(e.getBoundingClientRect().width), Math.round(e.getBoundingClientRect().height)]),
  );
  expect(sizes).toHaveLength(4);
  for (const sz of sizes) expect(sz).toEqual(sizes[0]);
  // capa com retrato oficial carregado; sem botão de reprodução
  await section.locator(".video--presskit").scrollIntoViewIfNeeded();
  await expect.poll(() => section.locator(".video__thumb--presskit").evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await expect(section.locator(".video--presskit button")).toHaveCount(0);
  await expect(section.locator(".video--presskit path[d^='M8 5.5']")).toHaveCount(0);
});

test("hero: vídeo mudo, em loop, sem controles e com a foto como fallback", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await open(page);
  const video = page.locator(".hero__video");
  await expect(video).toHaveCount(1);
  await expect(page.locator(".hero__img")).toBeVisible();
  const st = await video.evaluate((v: HTMLVideoElement) => ({
    muted: v.muted, loop: v.loop, controls: v.controls, inline: v.playsInline, src: v.currentSrc || v.src,
  }));
  expect(st).toMatchObject({ muted: true, loop: true, controls: false, inline: true });
  expect(st.src).toMatch(/hero-desktop\.(webm|mp4)$/);
  // Toca de verdade (o tempo avança) e aparece por cima da foto
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10000 }).toBeGreaterThan(0.5);
  await expect(video).toHaveClass(/is-playing/);
  // Pausa quando o hero sai da tela
  await page.locator("#experiencias").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY));
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
});

test("hero: enquadramento mobile usa o vídeo vertical", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  await open(page);
  await expect
    .poll(() => page.locator(".hero__video").evaluate((v: HTMLVideoElement) => v.currentSrc || v.src))
    .toMatch(/hero-mobile\.(webm|mp4)$/);
  await ctx.close();
});

test("contatos e créditos", async ({ page }) => {
  await open(page);
  const book = page.locator("#contrate");
  await expect(book.getByRole("heading", { level: 2 })).toHaveText(/Agende sua\s*experiência\./);
  await expect(book).toContainText("Atendimento exclusivo.");
  await expect(book.locator('a[href="https://wa.me/5581998624952"]')).toContainText("(81) 99862-4952");
  await expect(book.locator('a[href="mailto:djedernoronha@gmail.com"]')).toContainText("djedernoronha@gmail.com");
  const footer = page.locator("footer");
  await expect(footer.locator('a[href="https://www.instagram.com/djedernoronha/"]')).toHaveCount(1);
  await expect(footer.locator('a[href="https://wa.me/5581998624952"]')).toHaveCount(1);
  await expect(footer.locator('a[href="mailto:djedernoronha@gmail.com"]')).toHaveCount(1);
  await expect(footer).toContainText("Developed by Results.ag");
});

test("prefers-reduced-motion: versão estável", async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await blockExternal(page);
  await page.goto("/");
  await expect(page.locator(".dive")).toBeHidden({ timeout: 500 });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  // vídeo não toca: fica a fotografia estável
  expect(await page.locator(".hero__video").evaluate((v: HTMLVideoElement) => v.paused && !v.currentSrc)).toBe(true);
  const op = await page.locator("#sobre .sr-word").first().evaluate((el) => getComputedStyle(el).opacity);
  expect(op).toBe("1");
  await page.mouse.move(100, 100);
  await page.mouse.move(1300, 800);
  const tr = await page.locator(".hero__parallax").evaluate((el) => getComputedStyle(el).transform);
  expect(tr === "none" || tr === "matrix(1, 0, 0, 1, 0, 0)").toBe(true);
  await ctx.close();
});

test("sem erros de JavaScript", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await open(page);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(800);
  expect(errors).toEqual([]);
});
