import { Request, Response } from "express";
import type { 
  IVideoService, 
  ITranscriptionService, 
  ILlmService, 
  ITempFileRepository 
} from "../interfaces/index.js";

export class AnalyzeController {
  // Внедрение зависимостей через конструктор
  constructor(
    private readonly videoService: IVideoService,
    private readonly transcriptionService: ITranscriptionService,
    private readonly llmService: ILlmService,
    private readonly tempFileRepo: ITempFileRepository
  ) {}

  async handle(req: Request, res: Response) {
    const { url } = req.body as { url?: string };
    
    if (!url) {
      return res.status(400).json({ error: "url required" });
    }

    const tempDir = await this.tempFileRepo.createTempDir();

    try {
      const videoPath = await this.videoService.downloadVideo(url, tempDir);
      const transcript = await this.transcriptionService.transcribe(videoPath);
      const analysis = await this.llmService.analyzeTranscript(transcript);

      res.json({ transcript, ...analysis });

    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      
      if (msg === "NO_SPEECH") {
        return res.status(422).json({
          error: "В этом видео нет речи. Пожалуйста, попробуйте видео с озвучкой.",
        });
      }
      
      console.error("Analysis failed:", error);
      res.status(500).json({ error: msg });
    } finally {
      await this.tempFileRepo.cleanupDir(tempDir);
    }
  }
}
