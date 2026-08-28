import "server-only";

import { prisma } from "@/lib/db/prisma";

const demoHouseholdId = "household-demo-riverstone";

export async function resetDemoHousehold(): Promise<boolean> {
  const household = await prisma.household.findUnique({
    where: { id: demoHouseholdId },
    select: { id: true },
  });
  if (!household) return false;

  await prisma.$transaction([
    prisma.legacyMatchSession.deleteMany({
      where: { member: { householdId: demoHouseholdId } },
    }),
    prisma.hearingPreparationItem.deleteMany({
      where: { notice: { member: { householdId: demoHouseholdId } } },
    }),
    prisma.noticeClarification.deleteMany({
      where: { notice: { member: { householdId: demoHouseholdId } } },
    }),
    prisma.noticeExtractionSession.deleteMany({
      where: { notice: { member: { householdId: demoHouseholdId } } },
    }),
    prisma.householdMember.update({
      where: { id: "member-demo-anaya" },
      data: { sirState: "HEARING_SCHEDULED" },
    }),
    prisma.householdMember.update({
      where: { id: "member-demo-kiran" },
      data: { sirState: "LEGACY_MAPPING_REQUIRED" },
    }),
    prisma.householdMember.update({
      where: { id: "member-demo-meera" },
      data: { sirState: "UNKNOWN" },
    }),
    prisma.householdMember.update({
      where: { id: "member-demo-dev" },
      data: { sirState: "HEARING_SCHEDULED" },
    }),
    prisma.notice.update({
      where: { syntheticNoticeReference: "VR-NOTICE-DEMO-A-01" },
      data: { reason: null, hearingTime: null, hearingVenue: null },
    }),
    prisma.notice.update({
      where: { syntheticNoticeReference: "VR-NOTICE-DEMO-D-04" },
      data: {
        reason: "Synthetic record linkage review",
        hearingTime: "9:45 AM",
        hearingVenue: "Example East Facilitation Desk (mock)",
      },
    }),
    prisma.actionItem.updateMany({
      where: { member: { householdId: demoHouseholdId } },
      data: { status: "OPEN" },
    }),
  ]);

  return true;
}
