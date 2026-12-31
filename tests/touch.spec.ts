import { test, expect } from "@playwright/test";

test.use({
  viewport: { width: 390, height: 844 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: "reduce",
});

test("touch navigation, model control and viewport changes", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).tap();
  await page.locator("#main-nav").getByText("Products", { exact: true }).tap();
  await page.locator("#main-nav").getByText("ELORS Home").tap();
  await expect(page.locator(".home-copy")).toBeVisible();
  await page.getByText("Explore in 3D").tap();
  await expect(page.locator(".model canvas")).toBeVisible({ timeout: 12000 });
  await expect(page.locator(".model .loading")).toHaveCount(0);
  await page.getByRole("button", { name: "Next stage" }).tap();
  await expect(page.locator(".stage-info h2")).toHaveText("The brain");
  await page.locator(".timeline button").last().tap();
  await expect(page.locator(".stage-info h2")).toHaveText("Activation");
  await page.getByRole("button", { name: "Zoom in" }).tap();
  await page.getByRole("button", { name: "Reset view" }).tap();
  await page.locator(".model canvas").tap();
  await expect(page.locator(".parts-dialog")).toBeVisible();
  await page.getByRole("button", { name: "Close components" }).tap();
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator(".timeline")).toBeVisible();
  await page.getByRole("button", { name: "Previous stage" }).tap();
  await expect(page.locator(".stage-info h2")).toHaveText("The rear cover");
  expect(errors).toEqual([]);
});
