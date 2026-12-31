import { test, expect, type Page } from "@playwright/test";
import sharp from "sharp";
import AxeBuilder from "@axe-core/playwright";
import { chapters, pathOf } from "../src/data/chapters";
import { productIds } from "../src/data/products";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(({ page }) => {
  const log: string[] = [];
  errors.set(page, log);
  page.on("pageerror", (e) => log.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") log.push(e.text());
  });
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

test("all navigation destinations respond and have a heading", async ({ request }) => {
  for (const href of [
    "/",
    "/get-started",
    "/privacy",
    ...chapters.map(pathOf),
    ...productIds.map((id) => "/products/" + id),
  ]) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
    expect(await response.text(), href).toContain("<h1");
  }
  expect((await request.get("/products/unknown")).status()).toBe(404);
});

test("first visit, skip intro, navigation, and search shortcuts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  // Hold the brief CSS fade while testing the skip control independently of auto-dismissal.
  await page.addInitScript(() => {
    document.addEventListener("DOMContentLoaded", () => {
      const css = document.createElement("style");
      css.textContent = ".welcome { animation-play-state: paused !important; }";
      document.head.appendChild(css);
    });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const skip = page.getByText("Skip intro");
  await expect(skip).toBeVisible();
  await skip.click({ timeout: 2000 });
  await expect(page.locator(".welcome")).toBeHidden();
  await page.reload();
  await expect(page.locator(".welcome")).toBeHidden();
  const nav = page.locator("#main-nav");
  for (const label of ["Products", "Solutions", "Company", "Research"]) {
    const button = nav.getByRole("button", { name: label });
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(nav.getByRole("link").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(button).toBeFocused();
  }
  await nav.getByRole("button", { name: "Products" }).press("ArrowDown");
  await expect(nav.getByText("ELORS One")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/products\/one$/);
  await expect(page.locator(".product-copy h1")).toContainText("One");
  await page.keyboard.press("Control+k");
  const input = page.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("zzzz");
  await expect(page.getByText(/No matches/)).toBeVisible();
  await input.fill("esp32");
  await input.press("Enter");
  await expect(page).toHaveURL(/products\/home#assembly$/);
  await expect(page.locator(".finder")).not.toBeVisible();
  await expect(page.locator(".stage-info")).toBeInViewport({ timeout: 6500 });
});

test("hero, workflow, products, permissions, and all four demo states", async ({ page }) => {
  await page.goto("/");
  for (const name of ["One", "Studio", "Wallet", "Home"]) {
    await page.getByRole("button", { name: "Next highlight" }).click();
    await expect(page.locator("h1")).toContainText(name);
  }
  await page.getByRole("button", { name: "Next highlight" }).click();
  await page.getByText("Explore the Ecosystem").click();
  await expect(page.locator("#ecosystem h2")).toBeInViewport();
  await page.locator(".collection-list button").nth(2).click();
  await expect(page.getByText("Explore ELORS Wallet")).toHaveAttribute("href", "/products/wallet");
  for (let i = 0; i < 4; i++) await page.locator(".trip .metal").click();
  await expect(page.getByText("No booking or payment made")).toBeVisible();
  await page.getByText("Replay", { exact: true }).click();
  await expect(page.getByText(/Saved preference/)).toBeVisible();
  await page.getByText("Start later").click();
  await expect(page.locator(".priority")).toHaveText("11:00Focus time");
  const demo = page.locator(".choices");
  await demo.getByText("Studio").click();
  await page.getByLabel("Project", { exact: true }).fill("Interface study");
  await page.getByText("Slide", { exact: true }).click();
  await expect(page.locator(".draft")).toContainText("Interface study");
  await demo.getByText("Wallet").click();
  await expect(page.getByText("Review details")).toBeDisabled();
  await page.getByRole("slider").press("End");
  await page.getByText("Review details").click();
  await expect(page.getByText(/No payment can/)).toBeVisible();
  await demo.getByText("Home").click();
  await page.getByRole("slider").press("End");
  await page.getByText("Apply to demo").click();
  await expect(page.getByText(/Demo lamp/)).toContainText("100%");
  await page.getByRole("button", { name: "Reset demo" }).click();
  await expect(page.getByText(/Demo lamp/)).toContainText("25%");
  await page.locator("summary").last().click();
  await expect(page.getByText(/See the steps/)).toBeVisible();
});

test("mobile navigation, access and contact previews, deletion and validation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator("nav#main-nav").getByText("Products", { exact: true }).click();
  await page.locator("#main-nav").getByText("ELORS Studio").click();
  await page.locator(".product-copy").getByText("Early access").click();
  await expect(page.getByRole("combobox")).toHaveValue("studio");
  await page.getByText("Save local preview").click();
  await expect(page.locator("main").getByRole("alert")).toContainText("email address");
  await page.getByRole("textbox").fill("test@example.com");
  await page.getByRole("checkbox").check();
  await page.getByText("Save local preview").click();
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("elors.preview.access"))).toContain("studio");
  await page.getByText("Delete preview").click();
  expect(await page.evaluate(() => localStorage.getItem("elors.preview.access"))).toBeNull();
  await page.goto("/company/contact");
  await page.getByLabel("Email address").fill("test@example.com");
  await page.getByRole("checkbox").check();
  await page.getByText("Save local preview").click();
  await expect(page.locator("main").getByRole("alert")).toContainText("message");
  await page.getByLabel("Message", { exact: true }).fill("This is a sample preview.");
  await page.getByText("Save local preview").click();
  await expect(page.getByText(/Saved on this device/)).toBeVisible();
  await page.goto("/privacy");
  await page.getByText("Clear local previews").click();
  expect(await page.evaluate(() => localStorage.getItem("elors.preview.contact"))).toBeNull();
});

test("server rejects invalid forms and does not claim delivery without an endpoint", async ({
  request,
}) => {
  const post = (data: unknown) => request.post("/api/requests", { data });
  expect((await post({ kind: "access", email: "broken" })).status()).toBe(422);
  expect((await post({ kind: "contact", message: "x".repeat(14000) })).status()).toBe(400);
  expect(
    (await post({ kind: "access", email: "user@example.com", product: "home", consent: true })).status(),
  ).toBe(503);
});

test("native scroll, reversing, dragging, zoom, reset, selection and keyboard control", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/products/home");
  await page.getByText("Explore in 3D").click();
  const canvas = page.locator(".model canvas");
  await expect(canvas).toBeVisible({ timeout: 14000 });
  await expect(page.locator(".model .loading")).toHaveCount(0);
  const stage = page.locator(".stage-info h2");
  await expect(stage).toBeInViewport();
  await page.waitForTimeout(900);
  async function snapshot() {
    await page.mouse.move(0, 0);
    return sharp(await canvas.screenshot())
      .resize(64, 64)
      .greyscale()
      .raw()
      .toBuffer();
  }
  const baseline = await snapshot();
  const difference = (buffer: Buffer) =>
    buffer.reduce((sum, value, i) => sum + Math.abs(value - baseline[i]), 0) / buffer.length;
  await page.getByRole("button", { name: "Zoom in" }).click();
  await page.waitForTimeout(240);
  expect(difference(await snapshot())).toBeGreaterThan(3);
  await page.getByRole("button", { name: "Reset view" }).click();
  await page.waitForTimeout(240);
  expect(difference(await snapshot())).toBeLessThan(1.5);
  for (const i of [1, 2, 3, 4, 5, 3, 0]) {
    await page.evaluate((i) => {
      const rail = document.querySelector("#assembly")!;
      const y = scrollY + rail.getBoundingClientRect().top - 70;
      scrollTo({
        top: y + ((rail.clientHeight - rail.firstElementChild!.clientHeight) * i) / 5,
        behavior: "instant",
      });
    }, i);
    await expect(page.locator(".timeline button").nth(i)).toHaveAttribute("aria-current", "step");
    await page.waitForTimeout(120);
    if (i === 5) {
      const rect = (await canvas.boundingBox())!;
      const x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      await page.mouse.click(x, y);
      await expect(page.locator(".parts-dialog")).toBeVisible();
      await expect(page.locator(".parts-list button")).toHaveCount(10);
      await page.getByText("Fasteners", { exact: true }).first().click();
      await expect(page.locator(".parts-dialog h4")).toHaveText("Fasteners");
      await page.keyboard.press("Escape");
      const beforeDrag = await canvas.screenshot();
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + 120, y + 40, { steps: 6 });
      await page.mouse.up();
      await expect(page.locator(".parts-dialog")).not.toBeVisible();
      expect((await canvas.screenshot()).equals(beforeDrag)).toBeFalsy();
      await page.locator(".model").press("Home");
      await page.locator(".model").press("ArrowRight");
      await page.locator(".model").press("Enter");
      await expect(page.locator(".parts-dialog")).toBeVisible();
      await page.getByRole("button", { name: "Close components" }).click();
    }
  }
  await expect(stage).toHaveText("The enclosure");
});

test("reduced motion and WebGL fallback preserve all six stages on small screens", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string, ...args: unknown[]) {
        if (type.startsWith("webgl")) return null;
        return Reflect.apply(original, this, [type, ...args]);
      },
    });
  });
  await page.goto("/products/home#assembly");
  await expect(page.getByText(/3D unavailable/)).toBeVisible();
  for (let i = 0; i < 6; i++) {
    await page.locator(".timeline button").nth(i).click();
    await expect(page.locator(".still img")).toHaveJSProperty("complete", true);
    await expect
      .poll(() => page.locator(".still img").evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
  }
  await expect(page.getByText("Activation", { exact: true }).first()).toBeVisible();
  await page.locator(".stage-info").getByText("Components").click();
  await expect(page.locator(".parts-list")).toBeVisible();
});

test("layout widths and accessibility checks", async ({ page }) => {
  test.setTimeout(95000);
  for (const href of [
    "/",
    "/products/home",
    "/products/studio",
    "/get-started",
    "/company/contact",
    "/research/engineering",
  ]) {
    await page.goto(href);
    for (const width of [320, 390, 768, 901, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        href + " at " + width,
      ).toBeLessThanOrEqual(width);
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect
      .soft(
        serious.map((v) => [v.id, v.nodes.map((n) => n.target).slice(0, 6)]),
        href,
      )
      .toEqual([]);
  }
});
