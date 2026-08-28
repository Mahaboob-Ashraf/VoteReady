import "server-only";

import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

const geminiEnvironmentSchema = z.object({
  GEMINI_API_KEY: z.string().min(1),
});

export const GEMINI_MODEL = "gemini-3.5-flash" as const;

/**
 * Creates the server-only Gemini client for later evidence-interpretation tasks.
 * Task 0 deliberately makes no Gemini requests. Deterministic rules own SIR state.
 */
export function getGeminiClient(): GoogleGenAI {
  const environment = geminiEnvironmentSchema.parse(process.env);
  return new GoogleGenAI({ apiKey: environment.GEMINI_API_KEY });
}
