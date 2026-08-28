import { z } from "zod";

const nullableText = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .nullish()
  .transform((value) => value ?? null);

export const legacyEvidenceSchema = z
  .object({
    nativeName: nullableText,
    englishNameVisible: nullableText,
    relativeNameNative: nullableText,
    relativeNameEnglishVisible: nullableText,
    relationType: nullableText,
    age: z.number().int().min(0).max(120).nullish().transform((value) => value ?? null),
    houseNumber: nullableText,
    locality: nullableText,
    otherUsefulText: z.array(z.string().trim().min(1).max(200)).max(8).nullish().transform((value) => value ?? []),
  })
  .strict();

export const legacyExtractionResponseSchema = z
  .object({
    evidence: legacyEvidenceSchema,
    transliterationVariants: z.array(z.string().trim().min(1).max(200)).min(1).max(6),
  })
  .strict();

export type LegacyEvidence = z.infer<typeof legacyEvidenceSchema>;
export type LegacyExtractionResponse = z.infer<typeof legacyExtractionResponseSchema>;

export function parseLegacyExtractionResponse(input: unknown): LegacyExtractionResponse {
  const candidate =
    typeof input === "string"
      ? JSON.parse(input.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""))
      : input;
  return legacyExtractionResponseSchema.parse(candidate);
}

export function hasUsefulLegacyEvidence(evidence: LegacyEvidence): boolean {
  return Boolean(
    evidence.nativeName ||
      evidence.englishNameVisible ||
      evidence.relativeNameNative ||
      evidence.relativeNameEnglishVisible ||
      evidence.locality,
  );
}
