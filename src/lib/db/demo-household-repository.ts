import "server-only";

import type { ActionItem, Household, HouseholdMember, Notice } from "@/lib/domain/sir";
import { prisma } from "@/lib/db/prisma";

const demoHouseholdId = "household-demo-riverstone";
const demoMemberOrder = [
  "member-demo-anaya",
  "member-demo-kiran",
  "member-demo-meera",
  "member-demo-dev",
];

export interface PersistedDemoHousehold {
  household: Household;
  members: PersistedHouseholdMember[];
}

export interface PersistedHouseholdMember extends HouseholdMember {
  actionItems: ActionItem[];
  notices: Notice[];
  confirmedLegacyRecord: {
    id: string;
    syntheticLegacyId: string;
    displayNameEnglish: string;
  } | null;
  hearingWorkflow: {
    noticeId: string;
    clarification: {
      reasonCategory: import("@/lib/domain/sir").NoticeReasonCategory;
      reasonText: string;
      hearingTime: string | null;
      hearingVenue: string | null;
    } | null;
    preparationItems: Array<{ status: "NOT_READY" | "READY" }>;
  } | null;
}

export async function getPersistedDemoHousehold(): Promise<PersistedDemoHousehold> {
  const record = await prisma.household.findUnique({
    where: { id: demoHouseholdId },
    include: {
      members: {
        include: {
          actionItems: true,
          notices: {
            include: {
              clarification: true,
              preparationItems: { orderBy: { sortOrder: "asc" } },
            },
          },
          legacyMatchSessions: {
            where: { status: "CONFIRMED" },
            orderBy: { updatedAt: "desc" },
            take: 1,
            include: { selectedLegacyRecord: true },
          },
        },
      },
    },
  });

  if (!record) {
    throw new Error("The synthetic demo household has not been seeded.");
  }

  const orderById = new Map(demoMemberOrder.map((id, index) => [id, index]));
  const members = [...record.members].sort(
    (left, right) =>
      (orderById.get(left.id) ?? Number.MAX_SAFE_INTEGER) -
      (orderById.get(right.id) ?? Number.MAX_SAFE_INTEGER),
  );

  return {
    household: {
      id: record.id,
      name: record.name,
      createdAt: record.createdAt.toISOString(),
    },
    members: members.map((member) => {
      const hearingNotice = member.notices.find(({ hearingDate }) => hearingDate !== null);
      return {
      id: member.id,
      householdId: member.householdId,
      displayName: member.displayName,
      relationship: member.relationship,
      age: member.age,
      syntheticEpic: member.syntheticEpic,
      state: member.state,
      assemblyConstituency: member.assemblyConstituency,
      partNumber: member.partNumber,
      pollingStation: member.pollingStation,
      createdAt: member.createdAt.toISOString(),
      actionItems: member.actionItems.map((action) => ({
        id: action.id,
        memberId: action.memberId,
        type: action.type,
        title: action.title,
        description: action.description,
        urgency: action.urgency,
        status: action.status,
        dueDate: action.dueDate?.toISOString() ?? null,
        createdAt: action.createdAt.toISOString(),
      })),
      notices: member.notices.map((notice) => ({
        id: notice.id,
        memberId: notice.memberId,
        syntheticNoticeReference: notice.syntheticNoticeReference,
        hearingDate: notice.hearingDate?.toISOString() ?? null,
        hearingTime: notice.hearingTime,
        hearingVenue: notice.hearingVenue,
        reason: notice.reason,
        sourceStatus: notice.sourceStatus,
        createdAt: notice.createdAt.toISOString(),
      })),
      confirmedLegacyRecord: member.legacyMatchSessions[0]?.selectedLegacyRecord
        ? {
            id: member.legacyMatchSessions[0].selectedLegacyRecord.id,
            syntheticLegacyId: member.legacyMatchSessions[0].selectedLegacyRecord.syntheticLegacyId,
            displayNameEnglish: member.legacyMatchSessions[0].selectedLegacyRecord.displayNameEnglish,
          }
        : null,
      hearingWorkflow: hearingNotice
        ? {
            noticeId: hearingNotice.id,
            clarification: hearingNotice.clarification
              ? {
                  reasonCategory: hearingNotice.clarification.reasonCategory,
                  reasonText: hearingNotice.clarification.reasonText,
                  hearingTime: hearingNotice.clarification.hearingTime,
                  hearingVenue: hearingNotice.clarification.hearingVenue,
                }
              : null,
            preparationItems: hearingNotice.preparationItems.map(({ status }) => ({ status })),
          }
        : null,
    };
    }),
  };
}
