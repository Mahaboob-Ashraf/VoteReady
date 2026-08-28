import {
  extractLegacyEvidence,
  LegacyExtractionError,
  type LegacyVisionModel,
} from "@/lib/ai/legacy-extractor";
import { parseLegacyExtractionResponse } from "@/lib/validation/legacy-extraction";
import { describe, expect, it } from "vitest";

const valid = {
  evidence: {
    nativeName: "తారిన్ వెలుమా",
    englishNameVisible: null,
    relativeNameNative: "నెరిన్ వెలుమా",
    relativeNameEnglishVisible: "Nerin Veluma",
    relationType: "Father",
    age: 43,
    houseNumber: "27-8",
    locality: "Navira Demo Ward",
    otherUsefulText: ["Part 31"],
  },
  transliterationVariants: ["Taarin Veluma", "T Veluma"],
};

const image = { image: new Uint8Array([1, 2, 3]), mimeType: "image/png" };

function modelReturning(value: unknown): LegacyVisionModel {
  return { generate: async () => value };
}

describe("Gemini legacy extraction boundary", () => {
  it("accepts a valid structured model response", async () => {
    await expect(extractLegacyEvidence(image, modelReturning(JSON.stringify(valid)))).resolves.toEqual(valid);
  });

  it("normalizes missing optional fields to null or an empty list", () => {
    const parsed = parseLegacyExtractionResponse({
      evidence: { nativeName: "నమూనా పేరు" },
      transliterationVariants: ["Namuna Peru"],
    });
    expect(parsed.evidence.englishNameVisible).toBeNull();
    expect(parsed.evidence.age).toBeNull();
    expect(parsed.evidence.otherUsefulText).toEqual([]);
  });

  it("rejects an invalid structured response", async () => {
    const invalid = { ...valid, transliterationVariants: [] };
    await expect(extractLegacyEvidence(image, modelReturning(invalid))).rejects.toMatchObject({
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects malformed model JSON safely", async () => {
    await expect(extractLegacyEvidence(image, modelReturning("{not-json"))).rejects.toBeInstanceOf(
      LegacyExtractionError,
    );
  });

  it("maps an unavailable model service to a safe boundary error", async () => {
    const unavailable: LegacyVisionModel = {
      generate: async () => {
        throw new Error("rate limited");
      },
    };
    await expect(extractLegacyEvidence(image, unavailable)).rejects.toMatchObject({ code: "UNAVAILABLE" });
  });
});
