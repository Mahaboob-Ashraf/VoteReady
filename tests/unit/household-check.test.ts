import type {
  BloAssignment,
  CurrentRollStatus,
  Household,
  HouseholdMember,
  LegacyMappingStatus,
  NoticeClarificationFacts,
  NoticeFacts,
} from "@/lib/domain/sir";
import { MockSIRProvider } from "@/lib/providers/mock-sir-provider";
import type { SIRProvider } from "@/lib/providers/sir-provider";
import {
  checkHouseholdMembers,
  summarizeHouseholdCheck,
  type HouseholdCheckMember,
} from "@/lib/sir/check-household";
import { buildHouseholdCheckResult } from "@/lib/sir/household-check-result";
import { groupOfficialAssignments } from "@/lib/sir/member-journey";
import { describe, expect, it, vi } from "vitest";

const household: Household = {
  id: "household-demo-riverstone",
  name: "Riverstone household",
  createdAt: "2026-08-01T00:00:00.000Z",
};

const memberDetails = [
  ["member-demo-anaya", "Anaya Rao", "Parent", 47],
  ["member-demo-kiran", "Kiran Rao", "Parent", 51],
  ["member-demo-meera", "Meera Rao", "Daughter", 24],
  ["member-demo-dev", "Dev Rao", "Son", 20],
] as const;

function demoMembers(): HouseholdCheckMember[] {
  return memberDetails.map(([id, displayName, relationship, age], index) => ({
    id,
    householdId: household.id,
    displayName,
    relationship,
    age,
    syntheticEpic: `VR-DEMO-MEMBER-${index + 1}`,
    state: "Synthetic State",
    assemblyConstituency: "Synthetic Assembly",
    partNumber: String(index + 1),
    pollingStation: "Synthetic polling station",
    createdAt: "2026-08-01T00:00:00.000Z",
    actionItems: [],
    confirmedLegacyRecord: null,
    hearingWorkflow: null,
  }));
}

class RecordingProvider implements SIRProvider {
  readonly calls = {
    current: [] as string[],
    legacy: [] as string[],
    notice: [] as string[],
    official: [] as string[],
  };

  constructor(private readonly delegate: SIRProvider = new MockSIRProvider()) {}

  async getCurrentRollStatus(member: HouseholdMember): Promise<CurrentRollStatus> {
    this.calls.current.push(member.id);
    return this.delegate.getCurrentRollStatus(member);
  }

  async getLegacyMappingStatus(member: HouseholdMember): Promise<LegacyMappingStatus> {
    this.calls.legacy.push(member.id);
    return this.delegate.getLegacyMappingStatus(member);
  }

  async getNoticeStatus(member: HouseholdMember): Promise<NoticeFacts> {
    this.calls.notice.push(member.id);
    return this.delegate.getNoticeStatus(member);
  }

  async getBloAssignment(member: HouseholdMember): Promise<BloAssignment | null> {
    this.calls.official.push(member.id);
    return this.delegate.getBloAssignment(member);
  }

  async requestNoticeClarification(
    member: HouseholdMember,
    syntheticNoticeReference: string,
  ): Promise<NoticeClarificationFacts | null> {
    return this.delegate.requestNoticeClarification(member, syntheticNoticeReference);
  }
}

describe("household SIR check", () => {
  it("checks all four synthetic members through every provider operation without network calls or mutation", async () => {
    const members = demoMembers();
    const originalMembers = structuredClone(members);
    const provider = new RecordingProvider();
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    const checked = await checkHouseholdMembers(members, provider);

    expect(checked).toHaveLength(4);
    expect(provider.calls.current).toEqual(members.map(({ id }) => id));
    expect(provider.calls.legacy).toEqual(members.map(({ id }) => id));
    expect(provider.calls.notice).toEqual(members.map(({ id }) => id));
    expect(provider.calls.official).toEqual(members.map(({ id }) => id));
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(members).toEqual(originalMembers);
    expect(members.every(({ syntheticEpic }) => syntheticEpic.startsWith("VR-DEMO-"))).toBe(true);

    fetchSpy.mockRestore();
  });

  it("feeds provider facts into deterministic states and produces the four expected situations", async () => {
    const checked = await checkHouseholdMembers(demoMembers(), new MockSIRProvider());
    const summary = summarizeHouseholdCheck(checked);
    const result = buildHouseholdCheckResult({ household, members: checked, summary });

    expect(checked.map(({ assessment }) => assessment.state)).toEqual([
      "HEARING_SCHEDULED",
      "LEGACY_MAPPING_REQUIRED",
      "UNKNOWN",
      "HEARING_SCHEDULED",
    ]);
    expect(checked[1].facts.legacyMappingStatus).toBe("REQUIRED");
    expect(checked[1].assessment.state).toBe("LEGACY_MAPPING_REQUIRED");
    expect(result.members.map(({ situationTitle }) => situationTitle)).toEqual([
      "Hearing scheduled",
      "Old voter record needs to be linked",
      "Status could not be confirmed",
      "Earlier hearing scheduled",
    ]);
    expect(result.distinctSituations).toBe(4);
    expect(summary).toEqual({
      urgentActions: 2,
      unresolvedRecords: 1,
      upcomingHearings: 2,
      legacyMappingIssues: 1,
      officialAssignments: 3,
    });
  });

  it("detects three official assignments and keeps the shared assignment grouped", async () => {
    const checked = await checkHouseholdMembers(demoMembers(), new MockSIRProvider());
    const groups = groupOfficialAssignments(checked);

    expect(groups).toHaveLength(3);
    expect(groups.find(({ id }) => id === "mock-blo-14")?.members.map(({ id }) => id)).toEqual([
      "member-demo-anaya",
      "member-demo-kiran",
    ]);
  });

  it("keeps one failed member fact lookup UNKNOWN while completing the rest of the household", async () => {
    class PartialFailureProvider extends RecordingProvider {
      override async getNoticeStatus(member: HouseholdMember): Promise<NoticeFacts> {
        if (member.id === "member-demo-kiran") {
          throw new Error("Synthetic notice lookup unavailable");
        }
        return super.getNoticeStatus(member);
      }
    }

    const checked = await checkHouseholdMembers(demoMembers(), new PartialFailureProvider());

    expect(checked).toHaveLength(4);
    expect(checked.find(({ member }) => member.id === "member-demo-kiran")?.assessment.state).toBe(
      "UNKNOWN",
    );
    expect(checked.find(({ member }) => member.id === "member-demo-dev")?.assessment.state).toBe(
      "HEARING_SCHEDULED",
    );
  });
});
