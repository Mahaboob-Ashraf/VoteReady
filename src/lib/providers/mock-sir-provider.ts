import type {
  BloAssignment,
  CurrentRollStatus,
  HouseholdMember,
  LegacyMappingStatus,
  NoticeClarificationFacts,
  NoticeFacts,
} from "@/lib/domain/sir";
import type { SIRProvider } from "@/lib/providers/sir-provider";

type MockRecord = {
  currentRollStatus: CurrentRollStatus;
  legacyMappingStatus: LegacyMappingStatus;
  notice: NoticeFacts;
  blo: BloAssignment;
};

const noNotice: NoticeFacts = {
  status: "NONE",
  syntheticNoticeReference: null,
  hearingDate: null,
  hearingTime: null,
  hearingVenue: null,
  reason: null,
};

const records: Record<string, MockRecord> = {
  "member-demo-anaya": {
    currentRollStatus: "FOUND",
    legacyMappingStatus: "NOT_REQUIRED",
    notice: {
      status: "ISSUED",
      syntheticNoticeReference: "VR-NOTICE-DEMO-A-01",
      hearingDate: "2027-01-18",
      hearingTime: null,
      hearingVenue: null,
      reason: null,
    },
    blo: { id: "mock-blo-14", displayLabel: "Mock official · Part 14", isSynthetic: true },
  },
  "member-demo-kiran": {
    currentRollStatus: "FOUND",
    legacyMappingStatus: "REQUIRED",
    notice: noNotice,
    blo: { id: "mock-blo-14", displayLabel: "Mock official · Part 14", isSynthetic: true },
  },
  "member-demo-meera": {
    currentRollStatus: "UNRESOLVED",
    legacyMappingStatus: "UNRESOLVED",
    notice: { ...noNotice, status: "UNRESOLVED" },
    blo: { id: "mock-blo-52", displayLabel: "Mock official · Part 52", isSynthetic: true },
  },
  "member-demo-dev": {
    currentRollStatus: "FOUND",
    legacyMappingStatus: "NOT_REQUIRED",
    notice: {
      status: "ISSUED",
      syntheticNoticeReference: "VR-NOTICE-DEMO-D-04",
      hearingDate: "2026-12-09",
      hearingTime: "9:45 AM",
      hearingVenue: "Example East Facilitation Desk (mock)",
      reason: "Synthetic record linkage review",
    },
    blo: { id: "mock-blo-87", displayLabel: "Mock official · Part 87", isSynthetic: true },
  },
};

const clarifications: Record<string, NoticeClarificationFacts> = {
  "member-demo-anaya": {
    reasonCategory: "RELATIONSHIP_DETAIL_MISMATCH",
    reasonText: "A household relationship detail could not be confirmed in the synthetic review.",
    hearingTime: "10:40 AM",
    hearingVenue: "Navira Civic Demo Hall — Desk 3 (mock)",
    requestedEvidence: [
      {
        itemKey: "notice-reference",
        title: "Synthetic notice reference",
        description: "Keep the fictional notice reference available for the mock hearing.",
      },
      {
        itemKey: "relationship-summary",
        title: "Relationship evidence summary",
        description: "Prepare a synthetic summary showing the relationship that needs clarification.",
      },
      {
        itemKey: "current-demo-record",
        title: "Current demo voter record details",
        description: "Keep the VoteReady demo record details ready for comparison.",
      },
    ],
    source: "MOCK_SIR_PROVIDER",
  },
  "member-demo-dev": {
    reasonCategory: "DEMOGRAPHIC_DETAIL_MISMATCH",
    reasonText: "A demographic detail differs between two synthetic source records.",
    hearingTime: "9:45 AM",
    hearingVenue: "Example East Facilitation Desk (mock)",
    requestedEvidence: [
      {
        itemKey: "notice-reference",
        title: "Synthetic notice reference",
        description: "Keep the fictional notice reference available for the mock hearing.",
      },
      {
        itemKey: "detail-summary",
        title: "Demographic detail summary",
        description: "Prepare a synthetic comparison of the detail named in the clarification.",
      },
    ],
    source: "MOCK_SIR_PROVIDER",
  },
};

function recordFor(member: HouseholdMember): MockRecord {
  const record = records[member.id];
  if (!record) throw new Error(`No synthetic provider record for ${member.id}`);
  return record;
}

export class MockSIRProvider implements SIRProvider {
  async getCurrentRollStatus(member: HouseholdMember) {
    return recordFor(member).currentRollStatus;
  }

  async getLegacyMappingStatus(member: HouseholdMember) {
    return recordFor(member).legacyMappingStatus;
  }

  async getNoticeStatus(member: HouseholdMember) {
    return recordFor(member).notice;
  }

  async getBloAssignment(member: HouseholdMember) {
    return recordFor(member).blo;
  }

  async requestNoticeClarification(
    member: HouseholdMember,
    syntheticNoticeReference: string,
  ) {
    const record = recordFor(member);
    if (record.notice.syntheticNoticeReference !== syntheticNoticeReference) return null;
    return clarifications[member.id] ?? null;
  }
}
