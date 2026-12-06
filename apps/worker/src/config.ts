export const config = {
  port: Number(process.env.PORT ?? 3001),
  pythonPath: "/Users/dzmitry/Desktop/Projects/shortvideo-script/apps/worker/.venv/bin/python",
  transcribeScript: "transcribe.py",
  llm: {
    baseUrl: process.env.LLM_BASE_URL || "https://api.deepseek.com",
    apiKey: process.env.LLM_API_KEY || "",
    model: process.env.LLM_MODEL || "deepseek-chat",
  },
};
