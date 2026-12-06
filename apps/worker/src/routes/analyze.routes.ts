import { Router } from "express";
import { AnalyzeController } from "../controllers/AnalyzeController.js";
import { VideoService } from "../services/VideoService.js";
import { TranscriptionService } from "../services/TranscriptionService.js";
import { LlmService } from "../services/LlmService.js";
import { TempFileRepository } from "../repositories/TempFileRepository.js";

const router = Router();

// Собираем зависимости (Composition Root)
const videoService = new VideoService();
const transcriptionService = new TranscriptionService();
const llmService = new LlmService();
const tempFileRepo = new TempFileRepository();

const controller = new AnalyzeController(
  videoService,
  transcriptionService,
  llmService,
  tempFileRepo
);

router.post("/analyze", (req, res) => controller.handle(req, res));

export default router;
