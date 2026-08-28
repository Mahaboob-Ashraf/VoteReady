import "server-only";

import { GEMINI_MODEL, getGeminiClient } from "@/lib/ai/gemini";
import {
  hasUsefulLegacyEvidence,
  parseLegacyExtractionResponse,
  type LegacyExtractionResponse,
} from "@/lib/validation/legacy-extraction";

export type LegacyExtractionFailure = "UNAVAILABLE" | "INVALID_RESPONSE" | "UNREADABLE";

export class LegacyExtractionError extends Error {
  constructor(
    public readonly code: LegacyExtractionFailure,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = "LegacyExtractionError";
  }
}

export interface LegacyVisionModel {
  generate(input: { imageBase64: string; mimeType: string }): Promise<unknown>;
}

const responseJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["evidence", "transliterationVariants"],
  properties: {
    evidence: {
      type: "object",
      additionalProperties: false,
      required: [
        "nativeName",
        "englishNameVisible",
        "relativeNameNative",
        "relativeNameEnglishVisible",
        "relationType",
        "age",
        "houseNumber",
        "locality",
        "otherUsefulText",
      ],
      properties: {
        nativeName: { anyOf: [{ type: "string" }, { type: "null" }] },
        englishNameVisible: { anyOf: [{ type: "string" }, { type: "null" }] },
        relativeNameNative: { anyOf: [{ type: "string" }, { type: "null" }] },
        relativeNameEnglishVisible: { anyOf: [{ type: "string" }, { type: "null" }] },
        relationType: { anyOf: [{ type: "string" }, { type: "null" }] },
        age: { anyOf: [{ type: "integer", minimum: 0, maximum: 120 }, { type: "null" }] },
        houseNumber: { anyOf: [{ type: "string" }, { type: "null" }] },
        locality: { anyOf: [{ type: "string" }, { type: "null" }] },
        otherUsefulText: { type: "array", maxItems: 8, items: { type: "string" } },
      },
    },
    transliterationVariants: {
      type: "array",
      minItems: 1,
      maxItems: 6,
      items: { type: "string" },
    },
  },
} as const;

export class GeminiLegacyVisionModel implements LegacyVisionModel {
  async generate({ imageBase64, mimeType }: { imageBase64: string; mimeType: string }) {
    const client = getGeminiClient();
    const response = await client.models.generateContent({
      model: GEMINI_MODEL,
      contents: [
        {
          inlineData: { data: imageBase64, mimeType },
        },
        {
          text:
            "Read only the most visually emphasized voter row in this synthetic Telugu electoral-roll demo image. Extract visible identity clues without guessing. Use null for unreadable or absent values. Then provide 2 to 6 bounded, plausible English transliterations of the voter's Telugu name; these are spelling aids, not identity decisions. Return only the requested JSON structure.",
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseJsonSchema,
        temperature: 0,
      },
    });
    return response.text;
  }
}

export async function extractLegacyEvidence(
  input: { image: Uint8Array; mimeType: string },
  model: LegacyVisionModel = new GeminiLegacyVisionModel(),
): Promise<LegacyExtractionResponse> {
  let raw: unknown;
  try {
    raw = await model.generate({
      imageBase64: Buffer.from(input.image).toString("base64"),
      mimeType: input.mimeType,
    });
  } catch (error) {
    throw new LegacyExtractionError(
      "UNAVAILABLE",
      "The image-reading service is temporarily unavailable.",
      { cause: error },
    );
  }

  let parsed: LegacyExtractionResponse;
  try {
    parsed = parseLegacyExtractionResponse(raw);
  } catch (error) {
    throw new LegacyExtractionError(
      "INVALID_RESPONSE",
      "The image-reading service returned an invalid structured response.",
      { cause: error },
    );
  }

  if (!hasUsefulLegacyEvidence(parsed.evidence)) {
    throw new LegacyExtractionError(
      "UNREADABLE",
      "We couldn't read enough identity information from this image.",
    );
  }
  return parsed;
}

export const bundledDemoExtraction: LegacyExtractionResponse = {
  evidence: {
    nativeName: "తారిన్ వెలుమా",
    englishNameVisible: null,
    relativeNameNative: "నెరిన్ వెలుమా",
    relativeNameEnglishVisible: "Nerin Veluma",
    relationType: "Spouse",
    age: 43,
    houseNumber: "27-8",
    locality: "Navira Demo Ward",
    otherUsefulText: ["Synthetic roll year 2002", "Part 31"],
  },
  transliterationVariants: [
    "Taarin Veluma",
    "Tarin Veluma",
    "Thaarin Velluma",
    "T Veluma",
  ],
};
