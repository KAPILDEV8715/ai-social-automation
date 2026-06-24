import "dotenv/config";
import express from "express";
import fs from "node:fs/promises";
import path from "node:path";

import { startDailyCron } from "./scheduler/dailyCron.js";
import { generateQuote } from "./services/quoteService.js";
import { createQuoteImage } from "./services/imageService.js";
import { createReelPlaceholder } from "./services/reelService.js";

const app = express();

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/run", async (req, res) => {
  try {
    const niche = process.env.NICHE || "motivation";
    const handle = process.env.INSTA_HANDLE || "@dailymotivation";

    const data = await generateQuote({ niche });
    const imagePath = await createQuoteImage({ quote: data.quote, handle });
    const reelPath = await createReelPlaceholder({ durationSeconds: 15 });

    res.json({ data, imagePath, reelPath });
  } catch (err) {
    res.status(500).json({ error: String(err?.message || err) });
  }
});

async function ensureOutputDirs() {
  const dirs = [
    path.join(process.cwd(), "output", "images"),
    path.join(process.cwd(), "output", "reels")
  ];
  await Promise.all(dirs.map((d) => fs.mkdir(d, { recursive: true })));
}

async function runOnce() {
  console.log("[runOnce] Running Phase 1 once...");
  const niche = process.env.NICHE || "motivation";
  const handle = process.env.INSTA_HANDLE || "@dailymotivation";
  // Allow Gemini fallback so Phase 1 can be tested even during provider outages.
  process.env.GEMINI_ALLOW_FALLBACK = process.env.GEMINI_ALLOW_FALLBACK || "true";


  const data = await generateQuote({ niche });
  const imagePath = await createQuoteImage({ quote: data.quote, handle });
  const reelPath = await createReelPlaceholder({ durationSeconds: 15 });

  console.log("[runOnce] Done", { imagePath, reelPath });
}

const port = process.env.PORT ? Number(process.env.PORT) : 3000;

await ensureOutputDirs();

const once = process.argv.includes("--once");
if (once) {
  await runOnce();
  process.exit(0);
}

startDailyCron();

app.listen(port, () => {
  console.log(`[server] Listening on http://localhost:${port}`);
});

