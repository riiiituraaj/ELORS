// Regenerate the lightweight WebGL fallback and product still from the interactive viewer.
import { chromium } from "@playwright/test";
import sharp from "sharp";
const browser = await chromium.launch({
  channel: process.env.PW_CHANNEL || "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1400, height: 1200 },
    deviceScaleFactor: 1.8,
    reducedMotion: "reduce",
  });
  page.on("pageerror", (err) => console.error(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 600));
  });
  await page.goto((process.env.BASE_URL || "http://127.0.0.1:3040") + "/#assembly");
  await page.locator("#assembly").scrollIntoViewIfNeeded();
  await page.locator(".model canvas").waitFor();
  await page.addStyleTag({
    content:
      ".model{position:fixed!important;top:50px;left:100px;width:1000px;height:1000px;z-index:99;background:black}.model:before{display:none}.assembly-frame{overflow:visible}header,footer,.model-tools{visibility:hidden}",
  });
  await page.waitForTimeout(1400);
  for (let i = 5; i >= 0; i--) {
    await page
      .locator(".timeline button")
      .nth(i)
      .evaluate((el) => el.click());
    await page.locator(".timeline button").nth(i).and(page.locator("[aria-current]")).waitFor();
    await page.waitForTimeout(500);
    const buffer = await page.locator(".model").screenshot({ animations: "disabled" });
    const path = "public/art/" + (i === 5 ? "home" : "stage-" + i) + ".webp";
    await sharp(buffer)
      .resize(i === 5 ? 1400 : 800)
      .webp({ quality: 94 })
      .toFile(path);
    console.log(path);
  }
} finally {
  await browser.close();
}
