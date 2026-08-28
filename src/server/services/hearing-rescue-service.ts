import "server-only";

import { prisma } from "@/lib/db/prisma";
import type { HouseholdMember, NoticeFacts } from "@/lib/domain/sir";
import {
  evaluateHearingReadiness,
  applyNoticeClarification,
  explainNoticeReason,
} from "@/lib/hearing/evaluate-hearing-readiness";
import { MockSIRProvider } from "@/lib/providers/mock-sir-provider";
import type { SIRProvider } from "@/lib/providers/sir-provider";
import { noticeExtractionSchema, type NoticeExtraction } from "@/lib/validation/notice-extraction";

function toMember(record: {
  id: string;
  householdId: string;
  displayName: string;
  relationship: string;
  age: number;
  syntheticEpic: string;
  state: string;
  assemblyConstituency: string;
  partNumber: string;
  pollingStation: string;
  createdAt: Date;
}): HouseholdMember {
  return { ...record, createdAt: record.createdAt.toISOString() };
}

export async function createNoticeExtraction(input: {
  memberId: string;
  extraction: NoticeExtraction;
  method: "GEMINI" | "DEMO_FALLBACK";
}) {
  const notice = await prisma.notice.findFirst({
    where: { memberId: input.memberId, member: { householdId: "household-demo-riverstone" } },
    orderBy: { createdAt: "asc" },
  });
  if (!notice) return null;
  const extraction = input.extraction;
  return prisma.noticeExtractionSession.create({
    data: {
      noticeId: notice.id,
      noticeReference: extraction.noticeReference,
      electorName: extraction.electorName,
      hearingDate: extraction.hearingDate,
      hearingTime: extraction.hearingTime,
      hearingVenue: extraction.hearingVenue,
      reasonText: extraction.reasonText,
      requestedEvidenceText: extraction.requestedEvidenceText,
      constituencyText: extraction.constituencyText,
      partText: extraction.partText,
      issuingAuthorityText: extraction.issuingAuthorityText,
      otherVisibleText: extraction.otherVisibleText,
      extractionMethod: input.method,
    },
  });
}

export async function requestSyntheticNoticeClarification(
  memberId: string,
  provider: SIRProvider = new MockSIRProvider(),
): Promise<boolean> {
  const memberRecord = await prisma.householdMember.findFirst({
    where: { id: memberId, householdId: "household-demo-riverstone" },
    include: { notices: { orderBy: { createdAt: "asc" }, take: 1 } },
  });
  const notice = memberRecord?.notices[0];
  if (!memberRecord || !notice) return false;
  const clarification = await provider.requestNoticeClarification(
    toMember(memberRecord),
    notice.syntheticNoticeReference,
  );
  if (!clarification) return false;

  await prisma.$transaction(async (transaction) => {
    await transaction.noticeClarification.upsert({
      where: { noticeId: notice.id },
      update: {
        reasonCategory: clarification.reasonCategory,
        reasonText: clarification.reasonText,
        hearingTime: clarification.hearingTime,
        hearingVenue: clarification.hearingVenue,
        source: clarification.source,
      },
      create: {
        noticeId: notice.id,
        reasonCategory: clarification.reasonCategory,
        reasonText: clarification.reasonText,
        hearingTime: clarification.hearingTime,
        hearingVenue: clarification.hearingVenue,
        source: clarification.source,
      },
    });
    await transaction.hearingPreparationItem.deleteMany({ where: { noticeId: notice.id } });
    await transaction.hearingPreparationItem.createMany({
      data: clarification.requestedEvidence.map((item, index) => ({
        noticeId: notice.id,
        itemKey: item.itemKey,
        title: item.title,
        description: item.description,
        source: "MOCK_SIR_PROVIDER",
        status: "NOT_READY",
        sortOrder: index,
      })),
    });
  });
  return true;
}

export async function setHearingPreparationStatus(input: {
  memberId: string;
  itemId: string;
  status: "NOT_READY" | "READY";
}): Promise<boolean> {
  const item = await prisma.hearingPreparationItem.findFirst({
    where: { id: input.itemId, notice: { memberId: input.memberId } },
  });
  if (!item) return false;
  await prisma.hearingPreparationItem.update({
    where: { id: item.id },
    data: { status: input.status },
  });
  return true;
}

export async function resetHearingDemo(memberId: string): Promise<boolean> {
  const notice = await prisma.notice.findFirst({
    where: { memberId, member: { householdId: "household-demo-riverstone" } },
  });
  if (!notice) return false;
  await prisma.$transaction([
    prisma.hearingPreparationItem.deleteMany({ where: { noticeId: notice.id } }),
    prisma.noticeClarification.deleteMany({ where: { noticeId: notice.id } }),
    prisma.noticeExtractionSession.deleteMany({ where: { noticeId: notice.id } }),
    prisma.notice.update({
      where: { id: notice.id },
      data: { reason: null, hearingTime: null, hearingVenue: null },
    }),
  ]);
  return true;
}

export async function getHearingRescueView(memberId: string) {
  const member = await prisma.householdMember.findFirst({
    where: { id: memberId, householdId: "household-demo-riverstone" },
    include: {
      notices: {
        orderBy: { createdAt: "asc" },
        take: 1,
        include: {
          clarification: true,
          preparationItems: { orderBy: { sortOrder: "asc" } },
          extractionSessions: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  });
  const notice = member?.notices[0];
  if (!member || !notice || !notice.hearingDate) return null;
  const clarification = notice.clarification;
  const extractionRecord = notice.extractionSessions[0];
  const extraction = extractionRecord
    ? noticeExtractionSchema.parse({
        noticeReference: extractionRecord.noticeReference,
        electorName: extractionRecord.electorName,
        hearingDate: extractionRecord.hearingDate,
        hearingTime: extractionRecord.hearingTime,
        hearingVenue: extractionRecord.hearingVenue,
        reasonText: extractionRecord.reasonText,
        requestedEvidenceText: extractionRecord.requestedEvidenceText,
        constituencyText: extractionRecord.constituencyText,
        partText: extractionRecord.partText,
        issuingAuthorityText: extractionRecord.issuingAuthorityText,
        otherVisibleText: extractionRecord.otherVisibleText,
      })
    : null;
  const sourceNotice: NoticeFacts = {
    status: notice.sourceStatus,
    syntheticNoticeReference: notice.syntheticNoticeReference,
    hearingDate: notice.hearingDate.toISOString().slice(0, 10),
    hearingTime: notice.hearingTime,
    hearingVenue: notice.hearingVenue,
    reason: notice.reason,
  };
  const effectiveNotice: NoticeFacts = clarification
    ? applyNoticeClarification(sourceNotice, clarification)
    : sourceNotice;
  const items = notice.preparationItems.map((item) => ({
    id: item.id,
    itemKey: item.itemKey,
    title: item.title,
    description: item.description,
    status: item.status,
    source: item.source,
  }));
  const readiness = evaluateHearingReadiness({
    hearingDate: effectiveNotice.hearingDate,
    reason: effectiveNotice.reason,
    hearingTime: effectiveNotice.hearingTime,
    hearingVenue: effectiveNotice.hearingVenue,
    requestedEvidenceCount: clarification ? items.length : 0,
    preparationItems: items,
    hasClarification: Boolean(clarification),
  });
  return {
    member: { id: member.id, displayName: member.displayName },
    noticeId: notice.id,
    sourceNotice,
    effectiveNotice,
    extraction,
    extractionMethod: extractionRecord?.extractionMethod ?? null,
    clarification: clarification
      ? {
          reasonCategory: clarification.reasonCategory,
          reasonText: clarification.reasonText,
          hearingTime: clarification.hearingTime,
          hearingVenue: clarification.hearingVenue,
          source: clarification.source,
          citizenExplanation: explainNoticeReason(clarification.reasonCategory),
        }
      : null,
    preparationItems: items,
    readiness,
  };
}
