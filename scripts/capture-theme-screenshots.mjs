import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.SCREENSHOT_URL || "http://localhost:3000";
const outputDir = path.resolve(process.cwd(), "screenshots");

async function capture(theme, fileName) {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1512, height: 982 },
  });

  await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 120000 });

  await page.evaluate((selectedTheme) => {
    localStorage.setItem("theme", selectedTheme);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(selectedTheme);
  }, theme);

  await page.reload({ waitUntil: "networkidle", timeout: 120000 });
  await page.waitForTimeout(1200);

  await page.screenshot({
    path: path.join(outputDir, fileName),
    fullPage: true,
  });

  await browser.close();
}

await fs.mkdir(outputDir, { recursive: true });

await capture("light", "shodenza-home-light.png");
await capture("dark", "shodenza-home-dark.png");

console.log("Saved screenshots in:", outputDir);
