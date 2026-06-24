import fs from "node:fs/promises";
import path from "node:path";
import puppeteer from "puppeteer-core";

function ensurePuppeteerExecutable() {
  const p = process.env.PUPPETEER_EXECUTABLE_PATH;
  if (!p) {
    throw new Error(
      "PUPPETEER_EXECUTABLE_PATH is required when using puppeteer-core. Set it to your Chrome/Chromium executable path (e.g., /Applications/Google Chrome.app/Contents/MacOS/Google Chrome)."
    );
  }
  return p;
}

import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function renderTemplate({ templateHtml, quote, handle }) {
  return templateHtml
    .replaceAll("{{quote}}", quote.replaceAll("\r", ""))
    .replaceAll("{{handle}}", handle);
}

export async function createQuoteImage({ quote, handle = "@dailymotivation" } = {}) {
  if (!quote) throw new Error("createQuoteImage: missing quote");

  const outputDir = path.join(process.cwd(), "output", "images");
  await fs.mkdir(outputDir, { recursive: true });

  const templatePath = path.join(process.cwd(), "templates", "quote.html");
  const templateHtml = await fs.readFile(templatePath, "utf8");

  const html = renderTemplate({ templateHtml, quote, handle });

  const browser = await puppeteer.launch({
    headless: "new",
    executablePath: ensurePuppeteerExecutable(),
    args: ["--no-sandbox", "--disable-setuid-sandbox"]
  });




  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1080, height: 1350, deviceScaleFactor: 2 });
    await page.setContent(html, { waitUntil: "networkidle0" });

    const outPath = path.join(outputDir, "quote.png");
    await page.screenshot({ path: outPath });
    return outPath;
  } finally {
    await browser.close();
  }
}

