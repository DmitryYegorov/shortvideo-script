import express from "express";
import analyzeRoutes from "./routes/analyze.routes.js";
import { config } from "./config.js";

const app = express();
app.use(express.json());

app.use(analyzeRoutes);

app.listen(config.port, () => {
  console.log(`Worker running on :${config.port}`);
  console.log(`Using LLM: ${config.llm.model} at ${config.llm.baseUrl}`);
});
