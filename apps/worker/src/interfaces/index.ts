import type { TranscriptSegment, LlmAnalysisResult } from "@sv/shared";

export interface IVideoService {
  downloadVideo(url: string, dir: string): Promise<string>;
}

export interface ITranscriptionService {
  transcribe(videoPath: string): Promise<TranscriptSegment[]>;
}

export interface ILlmService {
  analyzeTranscript(transcript: TranscriptSegment[]): Promise<LlmAnalysisResult>;
}

export interface ITempFileRepository {
  createTempDir(): Promise<string>;
  cleanupDir(dirPath: string): Promise<void>;
}
