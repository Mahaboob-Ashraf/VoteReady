import type { LegacyEvidence } from "@/lib/validation/legacy-extraction";
import { normalizeText, normalizedTokens } from "@/lib/legacy/normalize";

export interface LegacyRecordForMatch {
  id: string;
  syntheticLegacyId: string;
  displayNameEnglish: string;
  displayNameNative: string | null;
  relativeNameEnglish: string | null;
  relativeNameNative: string | null;
  relationType: string | null;
  ageAtRoll: number | null;
  locality: string;
  assemblyConstituency: string | null;
  partNumber: string | null;
  houseNumber: string | null;
  rollYear: number;
}

export interface LegacyMatchExplanation {
  strongSignals: string[];
  differences: string[];
}

export interface RankedLegacyMatch {
  record: LegacyRecordForMatch;
  score: number;
  explanation: LegacyMatchExplanation;
}

function levenshtein(left: string, right: string): number {
  if (!left.length) return right.length;
  if (!right.length) return left.length;
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let row = 1; row <= left.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= right.length; column += 1) {
      current[column] = Math.min(
        current[column - 1] + 1,
        previous[column] + 1,
        previous[column - 1] + (left[row - 1] === right[column - 1] ? 0 : 1),
      );
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[right.length];
}

export function stringSimilarity(leftValue: string | null, rightValue: string | null): number {
  const left = normalizeText(leftValue);
  const right = normalizeText(rightValue);
  if (!left || !right) return 0;
  if (left === right) return 1;
  return 1 - levenshtein(left, right) / Math.max(left.length, right.length);
}

function tokenSimilarity(leftValue: string | null, rightValue: string | null): number {
  const left = normalizedTokens(leftValue);
  const right = normalizedTokens(rightValue);
  if (!left.length || !right.length) return 0;
  const forward = left.reduce((sum, token) => {
    const best = Math.max(...right.map((candidate) => stringSimilarity(token, candidate)));
    return sum + best;
  }, 0) / left.length;
  const backward = right.reduce((sum, token) => {
    const best = Math.max(...left.map((candidate) => stringSimilarity(token, candidate)));
    return sum + best;
  }, 0) / right.length;
  return (forward + backward) / 2;
}

function identityTextSimilarity(left: string | null, right: string | null): number {
  return Math.max(stringSimilarity(left, right), tokenSimilarity(left, right));
}

function bestSimilarity(values: Array<string | null>, candidates: Array<string | null>): number {
  const scores = values.flatMap((value) => candidates.map((candidate) => identityTextSimilarity(value, candidate)));
  return scores.length ? Math.max(...scores) : 0;
}

function ageCompatibility(extracted: number | null, stored: number | null): { score: number; difference: number | null } {
  if (extracted === null || stored === null) return { score: 0, difference: null };
  const difference = Math.abs(extracted - stored);
  if (difference === 0) return { score: 1, difference };
  if (difference <= 1) return { score: 0.9, difference };
  if (difference <= 3) return { score: 0.7, difference };
  if (difference <= 5) return { score: 0.4, difference };
  return { score: 0, difference };
}

function scoreOne(
  evidence: LegacyEvidence,
  transliterationVariants: string[],
  record: LegacyRecordForMatch,
): RankedLegacyMatch {
  const names = [evidence.englishNameVisible, evidence.nativeName, ...transliterationVariants];
  const storedNames = [record.displayNameEnglish, record.displayNameNative];
  const relatives = [evidence.relativeNameEnglishVisible, evidence.relativeNameNative];
  const storedRelatives = [record.relativeNameEnglish, record.relativeNameNative];
  const nameScore = bestSimilarity(names, storedNames);
  const relativeScore = bestSimilarity(relatives, storedRelatives);
  const localityScore = identityTextSimilarity(evidence.locality, record.locality);
  const houseScore = stringSimilarity(evidence.houseNumber, record.houseNumber);
  const age = ageCompatibility(evidence.age, record.ageAtRoll);

  let rawScore = nameScore * 48 + relativeScore * 25 + localityScore * 12 + age.score * 8 + houseScore * 7;
  const strongSignals: string[] = [];
  const differences: string[] = [];

  if (nameScore >= 0.82) strongSignals.push(`Name closely matches “${record.displayNameEnglish}”`);
  else if (names.some(Boolean)) differences.push(`Name has notable differences from “${record.displayNameEnglish}”`);

  if (relativeScore >= 0.82 && record.relativeNameEnglish) {
    strongSignals.push(`Relative name closely matches “${record.relativeNameEnglish}”`);
  } else if (relatives.some(Boolean) && record.relativeNameEnglish) {
    differences.push(`Relative name differs from “${record.relativeNameEnglish}”`);
    if (relativeScore < 0.45) rawScore -= 10;
  }

  if (localityScore >= 0.82 && evidence.locality) strongSignals.push(`Same or similar locality: ${record.locality}`);
  else if (evidence.locality) {
    differences.push(`Locality differs from ${record.locality}`);
    if (localityScore < 0.45) rawScore -= 5;
  }

  if (age.difference !== null) {
    if (age.difference <= 1) strongSignals.push(age.difference === 0 ? "Age matches exactly" : "Age differs by only 1 year");
    else differences.push(`Age differs by ${age.difference} years`);
    if (age.difference > 10) rawScore -= 4;
  }

  if (houseScore === 1 && evidence.houseNumber) strongSignals.push(`House number matches: ${record.houseNumber}`);
  else if (evidence.houseNumber && record.houseNumber) differences.push(`House number differs from ${record.houseNumber}`);

  const visibleEnglish = evidence.englishNameVisible ?? transliterationVariants[0] ?? null;
  if (visibleEnglish && nameScore >= 0.82 && normalizeText(visibleEnglish) !== normalizeText(record.displayNameEnglish)) {
    differences.unshift("English spelling differs, but the normalized name is similar");
  }

  return {
    record,
    score: Math.max(0, Math.min(100, Math.round(rawScore))),
    explanation: { strongSignals, differences },
  };
}

export function rankLegacyRecords(
  evidence: LegacyEvidence,
  transliterationVariants: string[],
  records: LegacyRecordForMatch[],
): RankedLegacyMatch[] {
  return records
    .map((record) => scoreOne(evidence, transliterationVariants.slice(0, 6), record))
    .sort((left, right) => right.score - left.score || left.record.syntheticLegacyId.localeCompare(right.record.syntheticLegacyId));
}
