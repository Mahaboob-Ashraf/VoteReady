import type { ActionItem, BloAssignment, HouseholdMember, SIRFacts } from "@/lib/domain/sir";
import { evaluateSIRState } from "@/lib/sir/evaluate-sir-state";
import {
  buildHouseholdActions,
  buildMemberJourney,
  groupOfficialAssignments,
  type MemberJourneySource,
} from "@/lib/sir/member-journey";
import { describe, expect, it } from "vitest";

const baseMember: HouseholdMember = {
  id: "member-test",
  householdId: "household-test",
  displayName: "Test Member",
  relationship: "Parent",
  age: 50,
  syntheticEpic: "VR-DEMO-TEST-01",
  state: "Synthetic State",
  assemblyConstituency: "Synthetic AC",
  partNumber: "1",
  pollingStation: "Synthetic Station",
  createdAt: "2026-08-01T00:00:00.000Z",
};

const noNotice: SIRFacts["notice"] = {
  status: "NONE",
  syntheticNoticeReference: null,
  hearingDate: null,
  hearingTime: null,
  hearingVenue: null,
  reason: null,
};

function action(memberId: string, urgency: ActionItem["urgency"], dueDate: string | null): ActionItem {
  return {
    id: `action-${memberId}`,
    memberId,
    type: "OTHER",
    title: "Synthetic action",
    description: "Synthetic action description",
    urgency,
    status: "OPEN",
    dueDate,
    createdAt: "2026-08-01T00:00:00.000Z",
  };
}

function source(
  id: string,
  facts: SIRFacts,
  dueDate: string | null,
  bloId = "mock-official-1",
): MemberJourneySource {
  const member = { ...baseMember, id, displayName: id };
  return {
    member,
    facts,
    assessment: evaluateSIRState(facts),
    blo: { id: bloId, displayLabel: `Mock official ${bloId}`, isSynthetic: true },
    actionItems: [
      action(
        id,
        facts.notice.hearingDate ? "HIGH" : facts.currentRollStatus === "UNRESOLVED" ? "MEDIUM" : "MEDIUM",
        dueDate,
      ),
    ],
  };
}

describe("member journey", () => {
  it("preserves a missing notice reason, time, and venue without fabricating values", () => {
    const facts: SIRFacts = {
      currentRollStatus: "FOUND",
      legacyMappingStatus: "NOT_REQUIRED",
      notice: {
        status: "ISSUED",
        syntheticNoticeReference: "VR-NOTICE-TEST-01",
        hearingDate: "2027-01-18",
        hearingTime: null,
        hearingVenue: null,
        reason: null,
      },
    };
    const journey = buildMemberJourney(source("anaya", facts, "2027-01-18T00:00:00.000Z"), [
      "mock-official-1",
    ]);

    expect(journey.hearing?.reason).toBeNull();
    expect(journey.hearing?.time).toBeNull();
    expect(journey.hearing?.venue).toBeNull();
    expect(journey.alerts).toContainEqual(
      expect.objectContaining({ body: "The source did not provide a reason for this notice." }),
    );
  });

  it("builds the legacy-mapping action with the interpretation/rules boundary", () => {
    const facts: SIRFacts = {
      currentRollStatus: "FOUND",
      legacyMappingStatus: "REQUIRED",
      notice: noNotice,
    };
    const journey = buildMemberJourney(source("kiran", facts, null), ["mock-official-1"]);

    expect(journey.primaryAction.title).toBe("Find the old family voter record");
    expect(journey.primaryAction.prototypeNote).toContain(
      "VoteReady's deterministic rules rank possible records",
    );
  });

  it("keeps UNKNOWN explicitly unresolved and never calls it deleted or rejected", () => {
    const facts: SIRFacts = {
      currentRollStatus: "UNRESOLVED",
      legacyMappingStatus: "UNRESOLVED",
      notice: { ...noNotice, status: "UNRESOLVED" },
    };
    const journey = buildMemberJourney(source("meera", facts, null), ["mock-official-1"]);
    const copy = JSON.stringify(journey);

    expect(journey.mainMessage).toContain("could not confirm");
    expect(copy).toContain("does NOT prove that the voter has been deleted");
    expect(copy.toLowerCase()).not.toContain("voter has been rejected");
  });

  it("places the earlier hearing before a later hearing at the same urgency", () => {
    const hearingFacts = (date: string): SIRFacts => ({
      currentRollStatus: "FOUND",
      legacyMappingStatus: "NOT_REQUIRED",
      notice: {
        status: "ISSUED",
        syntheticNoticeReference: `VR-NOTICE-${date}`,
        hearingDate: date,
        hearingTime: null,
        hearingVenue: null,
        reason: "Synthetic reason",
      },
    });
    const actions = buildHouseholdActions([
      source("anaya", hearingFacts("2027-01-18"), "2027-01-18T00:00:00.000Z"),
      source("dev", hearingFacts("2026-12-09"), "2026-12-09T00:00:00.000Z"),
    ]);

    expect(actions.map(({ memberId }) => memberId)).toEqual(["dev", "anaya"]);
    expect(actions.map(({ priorityLabel }) => priorityLabel)).toEqual(["Urgent", "Next"]);
  });

  it("orders hearings, legacy attention, and unresolved verification deterministically", () => {
    const hearing: SIRFacts = {
      currentRollStatus: "FOUND",
      legacyMappingStatus: "NOT_REQUIRED",
      notice: { ...noNotice, status: "ISSUED", hearingDate: "2026-12-09", reason: "Synthetic" },
    };
    const legacy: SIRFacts = {
      currentRollStatus: "FOUND",
      legacyMappingStatus: "REQUIRED",
      notice: noNotice,
    };
    const unknown: SIRFacts = {
      currentRollStatus: "UNRESOLVED",
      legacyMappingStatus: "UNRESOLVED",
      notice: { ...noNotice, status: "UNRESOLVED" },
    };
    const actions = buildHouseholdActions([
      source("meera", unknown, null),
      source("kiran", legacy, null),
      source("dev", hearing, "2026-12-09T00:00:00.000Z"),
    ]);

    expect(actions.map(({ memberId }) => memberId)).toEqual(["dev", "kiran", "meera"]);
    expect(actions.at(-1)?.priorityLabel).toBe("Unresolved");
  });

  it("keeps distinct mock official assignments grouped separately", () => {
    const member = (id: string, blo: BloAssignment) => ({
      member: { ...baseMember, id, displayName: id },
      blo,
    });
    const officialA: BloAssignment = {
      id: "official-a",
      displayLabel: "Mock official A",
      isSynthetic: true,
    };
    const officialB: BloAssignment = {
      id: "official-b",
      displayLabel: "Mock official B",
      isSynthetic: true,
    };
    const groups = groupOfficialAssignments([
      member("anaya", officialA),
      member("kiran", officialA),
      member("dev", officialB),
    ]);

    expect(groups).toHaveLength(2);
    expect(groups.find(({ id }) => id === "official-a")?.members).toHaveLength(2);
    expect(groups.find(({ id }) => id === "official-b")?.members[0]?.id).toBe("dev");
  });
});
