import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const household = await prisma.household.upsert({
    where: { id: "household-demo-riverstone" },
    update: {},
    create: {
      id: "household-demo-riverstone",
      name: "Riverstone household",
      members: {
        create: [
          {
            id: "member-demo-anaya",
            displayName: "Anaya Rao",
            relationship: "Parent",
            age: 58,
            syntheticEpic: "VR-DEMO-A-0001",
            state: "Telangana (demo)",
            assemblyConstituency: "Sample Nagar AC",
            partNumber: "14",
            pollingStation: "Riverbank Community Hall (mock)",
            sirState: "HEARING_SCHEDULED",
            notices: {
              create: {
                syntheticNoticeReference: "VR-NOTICE-DEMO-A-01",
                hearingDate: new Date("2027-01-18T00:00:00.000Z"),
                hearingTime: null,
                hearingVenue: null,
                reason: null,
                sourceStatus: "ISSUED",
              },
            },
            actionItems: {
              create: {
                type: "ATTEND_HEARING",
                title: "Prepare for the SIR hearing",
                description: "Review the synthetic notice and bring the requested records.",
                urgency: "HIGH",
                dueDate: new Date("2027-01-18T00:00:00.000Z"),
              },
            },
          },
          {
            id: "member-demo-kiran",
            displayName: "Kiran Rao",
            relationship: "Adult child",
            age: 31,
            syntheticEpic: "VR-DEMO-B-0002",
            state: "Telangana (demo)",
            assemblyConstituency: "Sample Nagar AC",
            partNumber: "14",
            pollingStation: "Riverbank Community Hall (mock)",
            sirState: "LEGACY_MAPPING_REQUIRED",
            actionItems: {
              create: {
                type: "FIND_LEGACY_RECORD",
                title: "Find a parent's old voter record",
                description: "Use an authorized official source to locate the older electoral entry.",
                urgency: "MEDIUM",
              },
            },
          },
          {
            id: "member-demo-meera",
            displayName: "Meera Rao",
            relationship: "Parent",
            age: 55,
            syntheticEpic: "VR-DEMO-C-0003",
            state: "Telangana (demo)",
            assemblyConstituency: "Sample Nagar AC",
            partNumber: "52",
            pollingStation: "Lakeside Learning Centre (mock)",
            sirState: "UNKNOWN",
            actionItems: {
              create: {
                type: "VERIFY_RECORD",
                title: "Verify through another official source",
                description: "An unresolved lookup does not prove deletion or that no notice exists.",
                urgency: "MEDIUM",
              },
            },
          },
          {
            id: "member-demo-dev",
            displayName: "Dev Rao",
            relationship: "Adult child",
            age: 27,
            syntheticEpic: "VR-DEMO-D-0004",
            state: "Telangana (demo)",
            assemblyConstituency: "Example East AC",
            partNumber: "87",
            pollingStation: "East Garden School (mock)",
            sirState: "HEARING_SCHEDULED",
            notices: {
              create: {
                syntheticNoticeReference: "VR-NOTICE-DEMO-D-04",
                hearingDate: new Date("2026-12-09T00:00:00.000Z"),
                hearingTime: "9:45 AM",
                hearingVenue: "Example East Facilitation Desk (mock)",
                reason: "Synthetic record linkage review",
                sourceStatus: "ISSUED",
              },
            },
            actionItems: {
              create: {
                type: "ATTEND_HEARING",
                title: "Prepare for the earlier hearing",
                description: "Confirm the mock venue and prepare the listed records.",
                urgency: "HIGH",
                dueDate: new Date("2026-12-09T00:00:00.000Z"),
              },
            },
          },
        ],
      },
    },
  });

  await prisma.$transaction(async (transaction) => {
    await transaction.hearingPreparationItem.deleteMany({
      where: { notice: { member: { householdId: household.id } } },
    });
    await transaction.noticeClarification.deleteMany({
      where: { notice: { member: { householdId: household.id } } },
    });
    await transaction.noticeExtractionSession.deleteMany({
      where: { notice: { member: { householdId: household.id } } },
    });
    await transaction.notice.update({
      where: { syntheticNoticeReference: "VR-NOTICE-DEMO-A-01" },
      data: { reason: null, hearingTime: null, hearingVenue: null },
    });
  });

  const legacyRecords = [
    {
      id: "legacy-demo-001",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-001",
      displayNameEnglish: "Taarin Veluma",
      displayNameNative: "తారిన్ వెలుమా",
      relativeNameEnglish: "Nerin Veluma",
      relativeNameNative: "నెరిన్ వెలుమా",
      relationType: "Spouse",
      ageAtRoll: 43,
      locality: "Navira Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "27-8",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-002",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-002",
      displayNameEnglish: "Tarin Velluma",
      displayNameNative: "టారిన్ వెల్లుమా",
      relativeNameEnglish: "Neerin Veluma",
      relativeNameNative: "నీరిన్ వెలుమా",
      relationType: "Father",
      ageAtRoll: 45,
      locality: "Naveera Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "27-9",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-003",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-003",
      displayNameEnglish: "Thaarin Veluma",
      displayNameNative: "థారిన్ వెలుమా",
      relativeNameEnglish: "Orin Veluma",
      relativeNameNative: "ఒరిన్ వెలుమా",
      relationType: "Father",
      ageAtRoll: 42,
      locality: "Navira Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "29-8",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-004",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-004",
      displayNameEnglish: "Taren Velumaa",
      displayNameNative: "టారెన్ వెలుమా",
      relativeNameEnglish: "Nerin Velumo",
      relativeNameNative: "నెరిన్ వెలుమో",
      relationType: "Father",
      ageAtRoll: 44,
      locality: "Naveera Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "27-8",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-005",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-005",
      displayNameEnglish: "Taarik Veluma",
      displayNameNative: "తారిక్ వెలుమా",
      relativeNameEnglish: "Nerin Veluma",
      relativeNameNative: "నెరిన్ వెలుమా",
      relationType: "Father",
      ageAtRoll: 43,
      locality: "Navira Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "28-8",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-006",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-006",
      displayNameEnglish: "Liraya Nomelu",
      displayNameNative: "లిరయా నొమేలు",
      relativeNameEnglish: "Romi Nomelu",
      relativeNameNative: "రోమి నొమేలు",
      relationType: "Father",
      ageAtRoll: 36,
      locality: "Pagiri Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "12-3",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-007",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-007",
      displayNameEnglish: "Devani Koralu",
      displayNameNative: "దేవాని కొరాలు",
      relativeNameEnglish: "Sivai Koralu",
      relativeNameNative: "సివై కొరాలు",
      relationType: "Spouse",
      ageAtRoll: 58,
      locality: "Bogana Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "14-5",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-008",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-008",
      displayNameEnglish: "Ishal Temaru",
      displayNameNative: "ఇషాల్ తెమరు",
      relativeNameEnglish: "Leyan Temaru",
      relativeNameNative: "లేయన్ తెమరు",
      relationType: "Father",
      ageAtRoll: 29,
      locality: "Midari Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "31",
      houseNumber: "19-2",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-009",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-009",
      displayNameEnglish: "Ruvin Kalero",
      displayNameNative: "రువిన్ కలేరో",
      relativeNameEnglish: "Mela Kalero",
      relativeNameNative: "మెలా కలేరో",
      relationType: "Spouse",
      ageAtRoll: 50,
      locality: "Chirugode Demo Ward",
      assemblyConstituency: "Fictional Central AC",
      partNumber: "32",
      houseNumber: "31-1",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-010",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-010",
      displayNameEnglish: "Enaya Torumi",
      displayNameNative: "ఎనయా తొరుమి",
      relativeNameEnglish: "Poyel Torumi",
      relativeNameNative: "పోయెల్ తొరుమి",
      relationType: "Father",
      ageAtRoll: 33,
      locality: "Velagu Demo Ward",
      assemblyConstituency: "Fictional South AC",
      partNumber: "47",
      houseNumber: "36-4",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-011",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-011",
      displayNameEnglish: "Viyana Loraki",
      displayNameNative: "వియాన లోరకి",
      relativeNameEnglish: "Keli Loraki",
      relativeNameNative: "కెలి లోరకి",
      relationType: "Father",
      ageAtRoll: 61,
      locality: "Gulla Demo Ward",
      assemblyConstituency: "Fictional South AC",
      partNumber: "47",
      houseNumber: "41-7",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-012",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-012",
      displayNameEnglish: "Orin Mavelu",
      displayNameNative: "ఒరిన్ మవేలు",
      relativeNameEnglish: "Sami Mavelu",
      relativeNameNative: "సమి మవేలు",
      relationType: "Father",
      ageAtRoll: 26,
      locality: "Kotta Demo Ward",
      assemblyConstituency: "Fictional South AC",
      partNumber: "47",
      houseNumber: "48-6",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-013",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-013",
      displayNameEnglish: "Zerin Paloru",
      displayNameNative: "జెరిన్ పలోరు",
      relativeNameEnglish: "Teya Paloru",
      relativeNameNative: "తేయా పలోరు",
      relationType: "Father",
      ageAtRoll: 38,
      locality: "Paloru Demo Block",
      assemblyConstituency: "Fictional North AC",
      partNumber: "8",
      houseNumber: "51-2",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-014",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-014",
      displayNameEnglish: "Kaviel Noruma",
      displayNameNative: "కవియెల్ నొరుమా",
      relativeNameEnglish: "Reni Noruma",
      relativeNameNative: "రెని నొరుమా",
      relationType: "Spouse",
      ageAtRoll: 47,
      locality: "Noruma Demo Quarter",
      assemblyConstituency: "Fictional North AC",
      partNumber: "8",
      houseNumber: "54-9",
      rollYear: 2002,
    },
    {
      id: "legacy-demo-015",
      syntheticLegacyId: "VR-LEGACY-DEMO-2002-015",
      displayNameEnglish: "Taarin Veluma",
      displayNameNative: "తారిన్ వెలుమా",
      relativeNameEnglish: "Nerin Kelor",
      relativeNameNative: "నెరిన్ కెలోర్",
      relationType: "Father",
      ageAtRoll: 55,
      locality: "Kelor Demo Quarter",
      assemblyConstituency: "Fictional North AC",
      partNumber: "8",
      houseNumber: "6-5",
      rollYear: 2002,
    },
  ] as const;

  await prisma.$transaction(async (transaction) => {
    await transaction.legacyMatchSession.deleteMany({
      where: { member: { householdId: household.id } },
    });
    await transaction.householdMember.update({
      where: { id: "member-demo-kiran" },
      data: { sirState: "LEGACY_MAPPING_REQUIRED" },
    });
    await transaction.legacyElectoralRecord.deleteMany({
      where: { syntheticLegacyId: { startsWith: "VR-LEGACY-DEMO-" } },
    });
    await transaction.legacyElectoralRecord.createMany({
      data: legacyRecords.map((record) => ({ ...record })),
    });
  });

  const [members, notices, actionItems, historicalRecords] = await Promise.all([
    prisma.householdMember.count({ where: { householdId: household.id } }),
    prisma.notice.count({ where: { member: { householdId: household.id } } }),
    prisma.actionItem.count({ where: { member: { householdId: household.id } } }),
    prisma.legacyElectoralRecord.count(),
  ]);

  console.log(
    `Seeded ${household.name}: ${members} members, ${notices} notices, ${actionItems} action items, ${historicalRecords} synthetic historical records.`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
