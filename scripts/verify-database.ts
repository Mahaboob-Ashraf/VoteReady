import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const expectedMemberIds = [
  "member-demo-anaya",
  "member-demo-kiran",
  "member-demo-meera",
  "member-demo-dev",
];

const expectedMemberStates = {
  "member-demo-anaya": "HEARING_SCHEDULED",
  "member-demo-dev": "HEARING_SCHEDULED",
  "member-demo-kiran": "LEGACY_MAPPING_REQUIRED",
  "member-demo-meera": "UNKNOWN",
} as const;

const expectedSyntheticEpics = {
  "member-demo-anaya": "VR-DEMO-A-0001",
  "member-demo-kiran": "VR-DEMO-B-0002",
  "member-demo-meera": "VR-DEMO-C-0003",
  "member-demo-dev": "VR-DEMO-D-0004",
} as const;

const encodedProhibitedIdentityTerms = [
  "c2FsZWVt",
  "c2FsaW0=",
  "cGFzaGE=",
  "YmFzaGE=",
  "bW9oYW1tZWQ=",
  "bW9oYW1tYWQ=",
  "bW9oZA==",
  "YWJkdWw=",
  "YWJkdXI=",
  "cmFobWFu",
  "cmVobWFu",
  "cmFoZWVt",
  "4LCu4LC54LCu4LGN4LCu4LCm4LGN",
  "4LCu4LGK4LC54LCu4LGN4LCu4LCm4LGN",
  "4LC44LCy4LGA4LCC",
  "4LCq4LC+4LC34LC+",
  "4LCs4LC+4LC34LC+",
  "4LCF4LCs4LGN4LCm4LGB4LCy4LGN",
  "4LCF4LCs4LGN4LCm4LGB4LCw4LGN",
  "c2F5ZWVkYSBiZWd1bQ==",
  "c2hhaWsgaW10aXlheg==",
  "c2hhaWsgeW91c3Vm",
  "Z29sbGEgcGFsbGkgc2Fyb2ph",
  "Z29sbGEgcGFsbGkgbWFsbGVzaGFt",
  "YmFuZGFyaSBsYWtzaG1pIG5hcmF5YW5h",
  "YmFuZGFyaSB2ZW5rYXRlc3dhcmEgcmFv",
  "a290YSByZWRkeSBhbml0aGE=",
  "a290YSByZWRkeSByYW11bHU=",
  "cG9ubmFsYSBzaGVrYXI=",
  "cG9ubmFsYSBuYXJhc2ltaGFsdQ==",
  "eWFkYXYgbWFkaHU=",
  "eWFkYXYga3Jpc2huYQ==",
  "bmFndWxhIGxha3NobWk=",
  "bmFndWxhIHNoYW5rYXJhaWFo",
] as const;

async function verifyDatabase() {
  const [household, legacyRecords, legacyMatchSessions, noticeExtractions, noticeClarifications, preparationItems] = await Promise.all([prisma.household.findUnique({
    where: { id: "household-demo-riverstone" },
    include: {
      members: {
        include: { notices: true, actionItems: true },
        orderBy: { id: "asc" },
      },
    },
  }), prisma.legacyElectoralRecord.findMany({ orderBy: { syntheticLegacyId: "asc" } }), prisma.legacyMatchSession.count(), prisma.noticeExtractionSession.count(), prisma.noticeClarification.count(), prisma.hearingPreparationItem.count()]);

  if (!household) throw new Error("Expected synthetic demo household was not found.");

  const memberIds = household.members.map(({ id }) => id).sort();
  const notices = household.members.flatMap(({ notices }) => notices);
  const actionItems = household.members.flatMap(({ actionItems }) => actionItems);

  if (JSON.stringify(memberIds) !== JSON.stringify([...expectedMemberIds].sort())) {
    throw new Error(`Unexpected synthetic member IDs: ${memberIds.join(", ")}`);
  }
  if (notices.length !== 2) throw new Error(`Expected 2 notices, found ${notices.length}.`);
  if (actionItems.length !== 4) {
    throw new Error(`Expected 4 action items, found ${actionItems.length}.`);
  }
  if (!actionItems.every(({ status }) => status === "OPEN")) {
    throw new Error("Expected every canonical demo action to be open.");
  }
  for (const member of household.members) {
    if (member.sirState !== expectedMemberStates[member.id as keyof typeof expectedMemberStates]) {
      throw new Error(`Unexpected canonical SIR state for ${member.id}: ${member.sirState}.`);
    }
    if (member.syntheticEpic !== expectedSyntheticEpics[member.id as keyof typeof expectedSyntheticEpics]) {
      throw new Error(`Unexpected synthetic voter reference for ${member.id}: ${member.syntheticEpic}.`);
    }
  }
  if (!household.members.every(({ syntheticEpic }) => syntheticEpic.startsWith("VR-DEMO-"))) {
    throw new Error("A persisted EPIC value is not clearly marked as synthetic.");
  }
  if (legacyRecords.length !== 15) {
    throw new Error(`Expected 15 synthetic historical records, found ${legacyRecords.length}.`);
  }
  if (!legacyRecords.every(({ syntheticLegacyId }) => syntheticLegacyId.startsWith("VR-LEGACY-DEMO-"))) {
    throw new Error("A historical-record identifier is not clearly marked as synthetic.");
  }
  if (!legacyRecords.some(({ displayNameNative }) => displayNameNative?.includes("తారిన్"))) {
    throw new Error("Expected Telugu synthetic target record was not found.");
  }
  const persistedDemoData = JSON.stringify({ household, legacyRecords }).toLocaleLowerCase("en");
  const prohibitedIdentityTerms = encodedProhibitedIdentityTerms.map((term) =>
    Buffer.from(term, "base64").toString("utf8").toLocaleLowerCase("en"),
  );
  if (prohibitedIdentityTerms.some((term) => persistedDemoData.includes(term))) {
    throw new Error("A prohibited prior identity token remains in persisted demo data.");
  }
  if (legacyMatchSessions !== 0) {
    throw new Error(`Expected a clean reset demo, found ${legacyMatchSessions} legacy match sessions.`);
  }
  if (noticeExtractions !== 0 || noticeClarifications !== 0 || preparationItems !== 0) {
    throw new Error("Expected a clean hearing demo with no extraction, clarification, or preparation rows.");
  }

  const anayaNotice = notices.find(({ memberId }) => memberId === "member-demo-anaya");
  if (
    !anayaNotice ||
    anayaNotice.reason !== null ||
    anayaNotice.hearingTime !== null ||
    anayaNotice.hearingVenue !== null
  ) {
    throw new Error("Anaya's synthetic notice must preserve unavailable reason, time, and venue as null.");
  }
  const devNotice = notices.find(({ memberId }) => memberId === "member-demo-dev");
  if (
    !devNotice ||
    devNotice.reason !== "Synthetic record linkage review" ||
    devNotice.hearingTime !== "9:45 AM" ||
    devNotice.hearingVenue !== "Example East Facilitation Desk (mock)"
  ) {
    throw new Error("Dev's canonical synthetic notice details were not restored.");
  }

  console.log(
    JSON.stringify(
      {
        household: household.id,
        members: household.members.length,
        notices: notices.length,
        actionItems: actionItems.length,
        syntheticHistoricalRecords: legacyRecords.length,
        legacyMatchSessions,
        hearingDemo: { noticeExtractions, noticeClarifications, preparationItems },
        memberStates: Object.fromEntries(
          household.members.map(({ id, sirState }) => [id, sirState]),
        ),
      },
      null,
      2,
    ),
  );
}

verifyDatabase()
  .catch((error: unknown) => {
    console.error("Database verification failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
