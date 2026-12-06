import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join } from "node:path";
import type { IVideoService } from "../interfaces/index.js";

const exec = promisify(execFile);

export class VideoService implements IVideoService {
  async downloadVideo(url: string, dir: string): Promise<string> {
    const videoPath = join(dir, "video.mp4");
    
    try {
      await exec("yt-dlp", ["-f", "mp4", "-o", videoPath, url], {
        timeout: 120_000,
      });
      return videoPath;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to download video: ${msg}`);
    }
  }
}
