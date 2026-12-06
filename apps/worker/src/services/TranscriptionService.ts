import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import type { TranscriptSegment } from "@sv/shared";
import type { ITranscriptionService } from "../interfaces/index.js";
import { config } from "../config.js";

const exec = promisify(execFile);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const WORKER_DIR = join(__dirname, "../..");

export class TranscriptionService implements ITranscriptionService {
  async transcribe(videoPath: string): Promise<TranscriptSegment[]> {
    const scriptPath = join(WORKER_DIR, config.transcribeScript);

    try {
      const { stdout } = await exec(
        config.pythonPath,
        [scriptPath, videoPath],
        { timeout: 300_000, maxBuffer: 50 * 1024 * 1024 }
      );
      
      const transcript = JSON.parse(stdout) as TranscriptSegment[];
      
      if (!transcript || transcript.length === 0) {
        throw new Error("NO_SPEECH");
      }
      
      return transcript;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg === "NO_SPEECH") throw error;
      throw new Error(`Transcription failed: ${msg}`);
    }
  }
}
