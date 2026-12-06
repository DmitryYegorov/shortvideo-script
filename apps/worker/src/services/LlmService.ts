import type { TranscriptSegment, LlmAnalysisResult } from "@sv/shared";
import type { ILlmService } from "../interfaces/index.js";
import { config } from "../config.js";

const SYSTEM_PROMPT = `
# РОЛЬ
Ты — профессиональный сценарист коротких видео (TikTok, Reels, Shorts) и эксперт по вирусному маркетингу.

# ЗАДАЧА
1. Проанализировать структуру видео.
2. Выделить хук (первые 3-5 секунд).
3. Оценить виральный потенциал (1-100).
4. Указать сильные/слабые стороны и целевую аудиторию.
5. Написать НОВЫЙ сценарий на ту же тему.

# КРИТЕРИИ ОЦЕНКИ
- Хук (0-30): цепляет ли внимание за 3 сек.
- Динамика (0-30): смена темпа, короткие предложения.
- Эмоции (0-20): юмор, удивление, триггеры.
- Полезность (0-20): конкретика.

# ОГРАНИЧЕНИЯ
1. НЕ КОПИРУЙ исходный текст (максимум 6 слов подряд).
2. Поле "script" ДОЛЖНО содержать минимум 5-7 сцен.
3. Отвечай ТОЛЬКО валидным JSON.

# ФОРМАТ ВЫВОДА (JSON)
{
  "viralScore": { "score": 75, "reasoning": "..." },
  "critique": { "willItFly": "...", "strengths": ["..."], "weaknesses": ["..."], "targetAudience": "..." },
  "hook": { "start": 0.0, "end": 3.5, "text": "..." },
  "structure": [{ "start": 3.5, "end": 8.0, "role": "...", "text": "..." }],
  "script": [{ "time": "0:00-0:03", "onScreen": "...", "voiceover": "..." }],
  "recommendations": [{ "current": "...", "suggestion": "...", "expectedResult": "..." }],
  "alternativeHooks": [{ "type": "...", "text": "...", "description": "..." }]
}
`;

export class LlmService implements ILlmService {
  async analyzeTranscript(transcript: TranscriptSegment[]): Promise<LlmAnalysisResult> {
    const { default: OpenAI } = await import("openai");
    
    const client = new OpenAI({
      baseURL: config.llm.baseUrl,
      apiKey: config.llm.apiKey,
    });

    const text = transcript
      .map((s) => `[${s.start.toFixed(1)}-${s.end.toFixed(1)}] ${s.text}`)
      .join("\n");

    try {
      const completion = await client.chat.completions.create({
        model: config.llm.model,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: text },
        ],
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) throw new Error("Empty LLM response");

      return JSON.parse(content) as LlmAnalysisResult;
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      throw new Error(`LLM analysis failed: ${msg}`);
    }
  }
}
