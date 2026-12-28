import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.SCREENSHOT_URL || "http://localhost:3000";
const appDir = path.resolve(process.cwd(), "src", "app");
const outputRoot = path.resolve(process.cwd(), "screenshots", "all-pages");
const themes = ["light", "dark"];

async function listPageFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      // Skip API and internal Next artifacts.
      if (entry.name === "api" || entry.name.startsWith("_")) continue;
      files.push(...(await listPageFiles(fullPath)));
      continue;
    }

    if (entry.isFile() && entry.name === "page.tsx") {
      files.push(fullPath);
    }
  }

  return files;
}

function filePathToRoute(pageFilePath) {
  const rel = path.relative(appDir, pageFilePath).replace(/\\/g, "/");
  const withoutSuffix = rel.replace(/(^|\/)page\.tsx$/, "");
  if (!withoutSuffix) return "/";
  return `/${withoutSuffix}`;
}

function routeToSlug(route) {
  if (route === "/") return "home";
  return route
    .replace(/^\//, "")
    .replace(/\//g, "__")
    .replace(/[^a-zA-Z0-9_\-]/g, "-");
}

async function ensureDir(dir) {
  await fs.mkdir(dir, { recursive: true });
}

async function captureTheme(theme, routes) {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1512, height: 982 },
  });

  await context.addInitScript((selectedTheme) => {
    localStorage.setItem("theme", selectedTheme);
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(selectedTheme);
  }, theme);

  const page = await context.newPage();
  const failures = [];

  for (const route of routes) {
    const routeSlug = routeToSlug(route);
    const outputPath = path.join(outputRoot, theme, `${routeSlug}.png`);

    try {
      await page.goto(`${baseUrl}${route}`, {
        waitUntil: "networkidle",
        timeout: 120000,
      });
      await page.waitForTimeout(800);
      await page.screenshot({ path: outputPath, fullPage: true });
      console.log(`[${theme}] captured ${route} -> ${outputPath}`);
    } catch (error) {
      failures.push({ route, error: String(error) });
      console.error(`[${theme}] failed ${route}: ${String(error)}`);
    }
  }

  await context.close();
  await browser.close();
  return failures;
}

await ensureDir(outputRoot);
await ensureDir(path.join(outputRoot, "light"));
await ensureDir(path.join(outputRoot, "dark"));

const pageFiles = await listPageFiles(appDir);
const routes = Array.from(new Set(pageFiles.map(filePathToRoute))).sort(
  (a, b) => a.localeCompare(b),
);

console.log(`Discovered ${routes.length} page routes.`);

const failureLog = [];
for (const theme of themes) {
  const failures = await captureTheme(theme, routes);
  failureLog.push(...failures.map((f) => ({ ...f, theme })));
}

const summaryPath = path.join(outputRoot, "summary.json");
await fs.writeFile(
  summaryPath,
  JSON.stringify(
    {
      baseUrl,
      routeCount: routes.length,
      routes,
      failureCount: failureLog.length,
      failures: failureLog,
    },
    null,
    2,
  ),
);

console.log(`Saved summary: ${summaryPath}`);
if (failureLog.length > 0) {
  console.log(`Completed with ${failureLog.length} failures.`);
} else {
  console.log("Completed with no failures.");
}
