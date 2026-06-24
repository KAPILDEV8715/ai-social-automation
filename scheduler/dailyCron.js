import cron from "node-cron";
import { generateQuote } from "../services/quoteService.js";
import { createQuoteImage } from "../services/imageService.js";
import { createReelPlaceholder } from "../services/reelService.js";

async function runPhase1() {
  console.log("[Phase1] Started");
  const niche = process.env.NICHE || "motivation";
  const handle = process.env.INSTA_HANDLE || "@dailymotivation";

  const data = await generateQuote({ niche });
  const imagePath = await createQuoteImage({ quote: data.quote, handle });
  const reelPath = await createReelPlaceholder({ durationSeconds: 15 });

  console.log("[Phase1] Done", { imagePath, reelPath });
  return { data, imagePath, reelPath };
}

export function startDailyCron() {
  const schedule = process.env.CRON_SCHEDULE || "0 7 * * *"; // default 7:00 AM

  cron.schedule(schedule, async () => {
    try {
      await runPhase1();
    } catch (err) {
      console.error("[Phase1] Failed:", err);
    }
  });

  console.log(`[scheduler] Daily cron scheduled: ${schedule}`);
}

