import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ITempFileRepository } from "../interfaces/index.js";

export class TempFileRepository implements ITempFileRepository {
  async createTempDir(): Promise<string> {
    return mkdtemp(join(tmpdir(), "sv-"));
  }

  async cleanupDir(dirPath: string): Promise<void> {
    try {
      await rm(dirPath, { recursive: true, force: true });
    } catch (e: unknown) {
      console.error(`Failed to cleanup dir ${dirPath}:`, e);
    }
  }
}
