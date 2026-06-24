import fs from "node:fs/promises";
import path from "node:path";
import ffmpeg from "fluent-ffmpeg";
import ffmpegPath from "ffmpeg-static";

ffmpeg.setFfmpegPath(ffmpegPath);

export async function createReelPlaceholder({ durationSeconds = 15 } = {}) {
  // Placeholder reel until we implement subtitles (.srt) + voice-over pipeline.
  // If assets/videos/background.mp4 exists, we trim it to durationSeconds.

  const outputDir = path.join(process.cwd(), "output", "reels");
  await fs.mkdir(outputDir, { recursive: true });

  const outPath = path.join(outputDir, "reel.mp4");

  const bgPath = path.join(process.cwd(), "assets", "videos", "background.mp4");

  try {
    await fs.access(bgPath);
  } catch {
    // Create an empty stub file so downstream steps can proceed.
    await fs.writeFile(outPath, "");
    return outPath;
  }

  return new Promise((resolve, reject) => {
    ffmpeg()
      .input(bgPath)
      .videoCodec("libx264")
      .audioCodec("aac")
      .outputOptions(["-shortest"])
      .duration(durationSeconds)
      .on("end", resolve)
      .on("error", reject)
      .save(outPath);
  });
}

