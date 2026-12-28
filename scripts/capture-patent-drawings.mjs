import fs from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const baseUrl = process.env.SCREENSHOT_URL || "http://localhost:3000";
const outDir = path.resolve(process.cwd(), "patent-drawings");

const CREDENTIALS = {
  farmer: { email: "ramesh@farm.in", password: "farmer123" },
  lab: { email: "anjali@ayurlab.in", password: "lab12345" },
  manufacturer: { email: "ops@vedacure.com", password: "mfr12345" },
  fpo: { email: "contact@keralafpo.org", password: "fpo12345" },
  admin: { email: "admin@shodenza.com", password: "admin123" },
};

const BATCH_A = "TA-MTX8IYZ4-3C02"; // Turmeric, golden path, fully verified
const BATCH_B = "TA-MTX8J049-CDF0"; // Ashwagandha label, real DNA reveals substitution

// Real Curcuma longa ITS2 sequence (fetched from NCBI GenBank) — submitting
// this against the Ashwagandha-labeled Batch B live-demonstrates the real
// species-substitution detection for the screenshot.
const TURMERIC_ITS2_SEQUENCE =
  ">live_demo_sample\n" +
  "TTGAGTCTTTGAACGCAAGTTGTGCCCGAGGCCTTGTGGTCGAGGGCACGCCTGCTTGGGCGTCATGGCATCGTCGCTTTTGCTCCATGCTTTGTCGGCATTGAGCGCGGAAGTTGGCCCCGTGTGCCCTCTCGGGCACAGTCGGTCGAAGAGCGGGTAGTCGGTAATCGTCGAGCACGATGGACGTTGGTCGTCGCGAGCGAGAACTGAACGTCGTCCTCGTCGTTTTGGGATGAGCCCTCAAGAGACCCTGTGTGATTGATGATTGCGGAGCCACGCGAAAGCGCCGCGTCAATCATTTGCGTGCG";

async function login(role) {
  const creds = CREDENTIALS[role];
  const res = await fetch(`${baseUrl}/api/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(creds),
  });
  if (!res.ok) throw new Error(`Login failed for ${role}: ${res.status}`);
  const setCookie = res.headers.get("set-cookie");
  // Node fetch collapses multiple Set-Cookie headers; use getSetCookie if available.
  const rawCookies =
    typeof res.headers.getSetCookie === "function"
      ? res.headers.getSetCookie()
      : setCookie
        ? [setCookie]
        : [];

  return rawCookies.map((c) => {
    const [pair] = c.split(";");
    const idx = pair.indexOf("=");
    const name = pair.slice(0, idx);
    const value = pair.slice(idx + 1);
    return {
      name,
      value,
      domain: "localhost",
      path: "/",
    };
  });
}

async function shot(page, name, { fullPage = true } = {}) {
  const outputPath = path.join(outDir, `${name}.png`);
  await page.waitForTimeout(700);
  await page.screenshot({ path: outputPath, fullPage });
  console.log(`captured ${name}`);
}

async function main() {
  await fs.mkdir(outDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1600, height: 1000 },
  });
  await context.addInitScript(() => {
    localStorage.setItem("theme", "dark");
    document.documentElement.classList.remove("light");
    document.documentElement.classList.add("dark");
  });
  const page = await context.newPage();

  // ─── 1. Public landing + verification (no login) ───
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "01-landing-page");

  await page.goto(`${baseUrl}/technology`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "02-technology-overview");

  // ─── 2. Farmer: real geo-tagged harvest registration ───
  const farmerCookies = await login("farmer");
  await context.addCookies(farmerCookies);

  await page.goto(`${baseUrl}/dashboard/farmer`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "03-farmer-dashboard");

  await page.goto(`${baseUrl}/dashboard/farmer/register`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "04-farmer-register-harvest");

  await page.goto(`${baseUrl}/dashboard/farmer/batches`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "05-farmer-batches");

  await context.clearCookies();

  // ─── 3. Lab: DNA metabarcoding + Pharmacopoeia compliance ───
  const labCookies = await login("lab");
  await context.addCookies(labCookies);

  await page.goto(`${baseUrl}/dashboard/lab`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "06-lab-dashboard");

  await page.goto(`${baseUrl}/dashboard/lab/dna`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "07-lab-dna-barcode-form-empty");

  // Live-demonstrate real species-substitution detection: select the
  // Ashwagandha-labeled batch, paste a real Turmeric ITS2 sequence, submit,
  // and capture the actual on-screen result.
  await page.selectOption("select", BATCH_B);
  await page.fill("textarea", TURMERIC_ITS2_SEQUENCE);
  await shot(page, "07b-lab-dna-barcode-form-filled");
  await page.click("button:has-text('Submit DNA Evidence')");
  await page.waitForSelector("text=DNA Evidence Recorded", { timeout: 30000 });
  await shot(page, "07c-lab-dna-species-mismatch-result");

  await page.goto(`${baseUrl}/dashboard/lab/certificate?batch=${BATCH_A}`, {
    waitUntil: "networkidle",
    timeout: 60000,
  });
  await shot(page, "08-lab-pharmacopoeia-compliance-form");

  await page.goto(`${baseUrl}/dashboard/lab/pending`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "09-lab-pending-queue");

  await context.clearCookies();

  // ─── 4. FPO: anti-tamper logistics + PUF telemetry ───
  const fpoCookies = await login("fpo");
  await context.addCookies(fpoCookies);

  await page.goto(`${baseUrl}/dashboard/fpo`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "10-fpo-logistics-dashboard");

  await page.goto(`${baseUrl}/dashboard/fpo/logistics`, { waitUntil: "networkidle", timeout: 60000 });
  // Expand the adulteration-flagged batch to show its real tamper badge + event history.
  await page.click(`text=${BATCH_B}`).catch(() => {});
  await shot(page, "11-fpo-anti-tamper-events");

  await page.goto(`${baseUrl}/dashboard/iot`, { waitUntil: "networkidle", timeout: 60000 });
  await page.selectOption("select", BATCH_A).catch(() => {});
  await shot(page, "12-puf-iot-telemetry-dashboard");

  await context.clearCookies();

  // ─── 5. Manufacturer ───
  const mfrCookies = await login("manufacturer");
  await context.addCookies(mfrCookies);

  await page.goto(`${baseUrl}/dashboard/manufacturer`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "13-manufacturer-dashboard");

  await page.goto(`${baseUrl}/dashboard/manufacturer/inventory`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "14-manufacturer-inventory");

  await context.clearCookies();

  // ─── 6. Admin overview ───
  const adminCookies = await login("admin");
  await context.addCookies(adminCookies);

  await page.goto(`${baseUrl}/dashboard/admin`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "15-admin-dashboard");

  await context.clearCookies();

  // ─── 7. Consumer QR verification — the money shots ───
  await page.goto(`${baseUrl}/verify?batch=${BATCH_A}`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "16-consumer-verify-golden-batch");

  await page.goto(`${baseUrl}/verify?batch=${BATCH_B}`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "17-consumer-verify-adulteration-detected");

  // ─── 8. Blockchain explorer — real on-chain proof ───
  await page.goto(`${baseUrl}/explorer`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "18-blockchain-explorer");

  // ─── 9. AI vision quality page ───
  await page.goto(`${baseUrl}/ai-quality`, { waitUntil: "networkidle", timeout: 60000 });
  await shot(page, "19-ai-vision-quality-analysis");

  await browser.close();
  console.log(`\nAll drawings saved to ${outDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
