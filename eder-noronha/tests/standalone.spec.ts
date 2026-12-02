import { expect, test } from "@playwright/test";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Valida dist/eder-noronha.html aberto direto do disco (file://), sem servidor.
const fileUrl = pathToFileURL(path.resolve(__dirname, "..", "dist", "eder-noronha.html")).href;

test.describe("HTML autônomo", () => {
  test.beforeEach(async ({ page }) => {
    await page.route(/^https?:\/\//, (r) => r.abort());
  });

  for (const vp of [
    { width: 1440, height: 900 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
    { width: 320, height: 720 },
  ]) {
    test(`abre sem servidor em ${vp.width}x${vp.height}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.setViewportSize(vp);
      await page.goto(fileUrl);
      await expect(page.locator(".dive")).toBeHidden({ timeout: 4000 });
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Eder\s*Noronha/i);
      for (const f of [0, 0.5, 1]) {
        await page.evaluate((x) => window.scrollTo(0, (document.body.scrollHeight - innerHeight) * x), f);
        await page.waitForTimeout(300);
        const [sw, iw] = await page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
        expect(sw).toBeLessThanOrEqual(iw);
      }
      // Todas as imagens embutidas carregam (inclusive as de carregamento tardio)
      const imgs = page.locator("main img:not(.video__thumb), main img.video__thumb--presskit");
      const n = await imgs.count();
      expect(n).toBe(9);
      for (let i = 0; i < n; i++) {
        await imgs.nth(i).scrollIntoViewIfNeeded();
        await expect.poll(() => imgs.nth(i).evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
        expect(await imgs.nth(i).getAttribute("src")).toMatch(/^data:image\/webp;base64,/);
      }
      // Fontes embutidas
      const fonts = await page.evaluate(async () => {
        await document.fonts.ready;
        return [document.fonts.check('800 40px "Barlow Condensed"'), document.fonts.check('40px "Instrument Serif"')];
      });
      expect(fonts).toEqual([true, true]);
      expect(errors).toEqual([]);
    });
  }

  test("interações: menu, galeria e vídeo sob demanda", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(fileUrl);
    await expect(page.locator(".dive")).toBeHidden({ timeout: 4000 });
    await page.getByRole("button", { name: "Menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" }).getByRole("link", { name: "Sobre" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();

    await page.locator("#experiencias").evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY));
    await page.getByRole("button", { name: "Próxima foto" }).click();
    await page.waitForTimeout(900);
    expect(await page.locator(".exp__track").evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);

    await expect(page.locator("iframe")).toHaveCount(0);
    await page.getByRole("button", { name: "Reproduzir Vídeo 01" }).click();
    await expect(page.locator("iframe")).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/LB9kG_nRxTM/);
    await page.getByRole("button", { name: "Fechar vídeo" }).click();
    await expect(page.getByRole("button", { name: "Reproduzir Vídeo 01" })).toBeFocused();
  });
});
