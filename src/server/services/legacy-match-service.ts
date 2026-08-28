import "server-only";

import { prisma } from "@/lib/db/prisma";
import { rankLegacyRecords, type RankedLegacyMatch } from "@/lib/legacy/matcher";
import {
  legacyEvidenceSchema,
  type LegacyExtractionResponse,
} from "@/lib/validation/legacy-extraction";
import { z } from "zod";

const variantsSchema = z.array(z.string().min(1).max(200)).min(1).max(6);

function sessionExtraction(session: {
  extractedNameNative: string | null;
  extractedNameEnglish: string | null;
  extractedRelativeNative: string | null;
  extractedRelativeEnglish: string | null;
  extractedRelationType: string | null;
  extractedAge: number | null;
  extractedHouseNumber: string | null;
  extractedLocality: string | null;
  otherUsefulText: unknown;
  transliterationVariants: unknown;
}): LegacyExtractionResponse {
  return {
    evidence: legacyEvidenceSchema.parse({
      nativeName: session.extractedNameNative,
      englishNameVisible: session.extractedNameEnglish,
      relativeNameNative: session.extractedRelativeNative,
      relativeNameEnglishVisible: session.extractedRelativeEnglish,
      relationType: session.extractedRelationType,
      age: session.extractedAge,
      houseNumber: session.extractedHouseNumber,
      locality: session.extractedLocality,
      otherUsefulText: session.otherUsefulText,
    }),
    transliterationVariants: variantsSchema.parse(session.transliterationVariants),
  };
}

export async function createLegacyMatchSession(input: {
  memberId: string;
  extraction: LegacyExtractionResponse;
  method: "GEMINI" | "DEMO_FALLBACK";
}) {
  const member = await prisma.householdMember.findUnique({ where: { id: input.memberId } });
  if (!member || member.householdId !== "household-demo-riverstone") return null;
  const { evidence } = input.extraction;
  return prisma.legacyMatchSession.create({
    data: {
      memberId: input.memberId,
      extractedNameNative: evidence.nativeName,
      extractedNameEnglish: evidence.englishNameVisible,
      extractedRelativeNative: evidence.relativeNameNative,
      extractedRelativeEnglish: evidence.relativeNameEnglishVisible,
      extractedRelationType: evidence.relationType,
      extractedAge: evidence.age,
      extractedHouseNumber: evidence.houseNumber,
      extractedLocality: evidence.locality,
      otherUsefulText: evidence.otherUsefulText,
      transliterationVariants: input.extraction.transliterationVariants,
      extractionMethod: input.method,
    },
  });
}

export interface LegacySessionMatches {
  session: {
    id: string;
    memberId: string;
    extractionMethod: "GEMINI" | "DEMO_FALLBACK";
    status: "REVIEWING" | "CONFIRMED" | "FAILED";
    selectedLegacyRecordId: string | null;
  };
  extraction: LegacyExtractionResponse;
  matches: RankedLegacyMatch[];
}

export async function getLegacySessionMatches(
  memberId: string,
  sessionId: string,
): Promise<LegacySessionMatches | null> {
  const [session, records] = await Promise.all([
    prisma.legacyMatchSession.findFirst({ where: { id: sessionId, memberId } }),
    prisma.legacyElectoralRecord.findMany(),
  ]);
  if (!session) return null;
  const extraction = sessionExtraction(session);
  return {
    session: {
      id: session.id,
      memberId: session.memberId,
      extractionMethod: session.extractionMethod,
      status: session.status,
      selectedLegacyRecordId: session.selectedLegacyRecordId,
    },
    extraction,
    matches: rankLegacyRecords(extraction.evidence, extraction.transliterationVariants, records),
  };
}

export async function confirmLegacyCandidate(input: {
  memberId: string;
  sessionId: string;
  recordId: string;
}): Promise<boolean> {
  return prisma.$transaction(async (transaction) => {
    const [session, record] = await Promise.all([
      transaction.legacyMatchSession.findFirst({
        where: { id: input.sessionId, memberId: input.memberId },
      }),
      transaction.legacyElectoralRecord.findUnique({ where: { id: input.recordId } }),
    ]);
    if (!session || !record) return false;
    await transaction.legacyMatchSession.update({
      where: { id: session.id },
      data: { status: "CONFIRMED", selectedLegacyRecordId: record.id },
    });
    await transaction.householdMember.update({
      where: { id: input.memberId },
      data: { sirState: "LEGACY_MAPPING_IN_PROGRESS" },
    });
    return true;
  });
}

export async function resetLegacyDemo(memberId: string): Promise<boolean> {
  const member = await prisma.householdMember.findFirst({
    where: { id: memberId, householdId: "household-demo-riverstone" },
  });
  if (!member) return false;
  await prisma.$transaction([
    prisma.legacyMatchSession.deleteMany({ where: { memberId } }),
    prisma.householdMember.update({
      where: { id: memberId },
      data: { sirState: "LEGACY_MAPPING_REQUIRED" },
    }),
  ]);
  return true;
}
