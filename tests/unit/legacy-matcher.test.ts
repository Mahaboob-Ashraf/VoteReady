import { rankLegacyRecords, type LegacyRecordForMatch } from "@/lib/legacy/matcher";
import type { LegacyEvidence } from "@/lib/validation/legacy-extraction";
import { describe, expect, it } from "vitest";

const baseEvidence: LegacyEvidence = {
  nativeName: null,
  englishNameVisible: "Taarin Veluma",
  relativeNameNative: null,
  relativeNameEnglishVisible: "Nerin Veluma",
  relationType: "Father",
  age: 43,
  houseNumber: "27-8",
  locality: "Navira Demo Ward",
  otherUsefulText: [],
};

const correct: LegacyRecordForMatch = {
  id: "correct",
  syntheticLegacyId: "VR-LEGACY-DEMO-001",
  displayNameEnglish: "Taarin Veluma",
  displayNameNative: "తారిన్ వెలుమా",
  relativeNameEnglish: "Nerin Veluma",
  relativeNameNative: "నెరిన్ వెలుమా",
  relationType: "Father",
  ageAtRoll: 43,
  locality: "Navira Demo Ward",
  assemblyConstituency: "Fictional AC",
  partNumber: "31",
  houseNumber: "27-8",
  rollYear: 2002,
};

const confusing: LegacyRecordForMatch = {
  ...correct,
  id: "confusing",
  syntheticLegacyId: "VR-LEGACY-DEMO-002",
  displayNameEnglish: "Tarin Velluma",
  relativeNameEnglish: "Orin Veluma",
  relativeNameNative: "ఒరిన్ వెలుమా",
  ageAtRoll: 50,
  locality: "Kelor Demo Quarter",
  houseNumber: "9-2",
};

function score(evidence: LegacyEvidence, record: LegacyRecordForMatch, variants: string[] = []) {
  return rankLegacyRecords(evidence, variants, [record])[0].score;
}

describe("deterministic legacy matcher", () => {
  it("scores an exact English name match strongly", () => {
    expect(score(baseEvidence, correct)).toBe(100);
  });

  it("uses a Telugu-derived transliteration variant", () => {
    const evidence = { ...baseEvidence, englishNameVisible: null, nativeName: "తారిన్ వెలుమా" };
    expect(score(evidence, correct, ["Taarin Veluma"])).toBe(100);
  });

  it("normalizes an initial and the full fictional name", () => {
    expect(score({ ...baseEvidence, englishNameVisible: "T Veluma" }, correct)).toBe(100);
  });

  it("raises a candidate when the relative name matches", () => {
    const withoutRelative = score({ ...baseEvidence, relativeNameEnglishVisible: null }, correct);
    expect(score(baseEvidence, correct)).toBeGreaterThan(withoutRelative);
  });

  it("raises a candidate when the locality matches", () => {
    const withoutLocality = score({ ...baseEvidence, locality: null }, correct);
    expect(score(baseEvidence, correct)).toBeGreaterThan(withoutLocality);
  });

  it("rewards a near age more than a distant age", () => {
    expect(score(baseEvidence, { ...correct, ageAtRoll: 42 })).toBeGreaterThan(
      score(baseEvidence, { ...correct, ageAtRoll: 61 }),
    );
  });

  it("penalizes wrong relative and locality evidence", () => {
    expect(score(baseEvidence, confusing)).toBeLessThan(score(baseEvidence, correct) - 20);
  });

  it("ranks the correct synthetic record above a confusing near-match", () => {
    expect(rankLegacyRecords(baseEvidence, ["Tarin Velluma"], [confusing, correct])[0].record.id).toBe("correct");
  });

  it("does not create a false strong match when no evidence exists", () => {
    const empty: LegacyEvidence = {
      nativeName: null,
      englishNameVisible: null,
      relativeNameNative: null,
      relativeNameEnglishVisible: null,
      relationType: null,
      age: null,
      houseNumber: null,
      locality: null,
      otherUsefulText: [],
    };
    expect(score(empty, correct)).toBe(0);
  });

  it("returns the same scores and order across repeated runs", () => {
    const first = rankLegacyRecords(baseEvidence, ["T Veluma"], [confusing, correct]);
    const second = rankLegacyRecords(baseEvidence, ["T Veluma"], [confusing, correct]);
    expect(second).toEqual(first);
  });
});
