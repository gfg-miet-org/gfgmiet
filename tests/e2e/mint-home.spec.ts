import { expect, test } from "@playwright/test";

test("the Mint home centers its title and links to public events and results", async ({ page }) => {
  for (const width of [390, 1200]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const title = page.getByRole("heading", { name: "GeeksforGeeks Campus Body MIET", level: 1 });
    await expect(title).toBeVisible();
    await expect(title).toHaveCSS("text-align", "center");
    const content = page.locator(".mint-hero");
    await expect(content.getByRole("link", { name: "Explore events" })).toHaveAttribute("href", "/events");
    const results = page.getByRole("link", { name: "View results", exact: true });
    await expect(results).toHaveAttribute("href", "/events/geeks2code-2026#results");
    expect(await page.evaluate(() => document.documentElement.scrollWidth))
      .toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
  }
});

test("the Mint hero respects the reduced motion preference", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const copy = page.locator(".mint-hero-copy");
  await expect(copy).toHaveCSS("animation-name", "none");
  await expect(copy.getByRole("heading", { level: 1 })).toBeVisible();
  const canvas = page.locator(".hero-liquid-canvas");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(canvas).toHaveAttribute("data-motion", "static");
  await expect(page.getByRole("button", { name: /background animation/i })).toHaveCount(0);
});

test("the Mint hero renders flowing liquid contour lines with pause and play controls", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 844 });
  await page.goto("/");

  const canvas = page.locator(".hero-liquid-canvas");
  await expect(canvas).toHaveAttribute("aria-hidden", "true");
  await expect(canvas).toHaveAttribute("data-ready", "true");
  await expect(canvas).toHaveAttribute("data-motion", "active");

  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.width).toBeGreaterThanOrEqual(1000);
  expect(box!.height).toBeGreaterThanOrEqual(400);

  const frameA = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await page.waitForTimeout(350);
  const frameB = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  expect(frameA).not.toBe(frameB);

  const pauseButton = page.getByRole("button", { name: "Pause background animation", exact: true });
  await pauseButton.click();
  await expect(canvas).toHaveAttribute("data-motion", "paused");

  const pausedA = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  await page.waitForTimeout(300);
  const pausedB = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
  expect(pausedA).toBe(pausedB);

  const playButton = page.getByRole("button", { name: "Play background animation", exact: true });
  await playButton.click();
  await expect(canvas).toHaveAttribute("data-motion", "active");

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(canvas).toHaveAttribute("data-motion", "paused");

  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(canvas).toHaveAttribute("data-motion", "active");
});
