import type { HouseholdMember, NoticeFacts } from "@/lib/domain/sir";
import {
  applyNoticeClarification,
  evaluateHearingReadiness,
  resetHearingNoticeFacts,
} from "@/lib/hearing/evaluate-hearing-readiness";
import { MockSIRProvider } from "@/lib/providers/mock-sir-provider";
import { describe, expect, it } from "vitest";

const baseNotice: NoticeFacts = {
  status: "ISSUED",
  syntheticNoticeReference: "VR-NOTICE-DEMO-A-01",
  hearingDate: "2027-01-18",
  hearingTime: null,
  hearingVenue: null,
  reason: null,
};

const baseInput = {
  hearingDate: baseNotice.hearingDate,
  reason: baseNotice.reason,
  hearingTime: baseNotice.hearingTime,
  hearingVenue: baseNotice.hearingVenue,
  requestedEvidenceCount: 0,
  preparationItems: [],
  hasClarification: false,
} as const;

describe("deterministic hearing readiness", () => {
  it("requires clarification when the date exists but the reason is missing", () => {
    expect(evaluateHearingReadiness(baseInput).state).toBe("CLARIFICATION_REQUIRED");
  });

  it("keeps a missing time unknown", () => {
    const result = evaluateHearingReadiness({ ...baseInput, reason: "Synthetic reason", hearingVenue: "Mock venue", requestedEvidenceCount: 1 });
    expect(result.state).toBe("CLARIFICATION_REQUIRED");
  });

  it("keeps a missing venue unknown", () => {
    const result = evaluateHearingReadiness({ ...baseInput, reason: "Synthetic reason", hearingTime: "10:40 AM", requestedEvidenceCount: 1 });
    expect(result.state).toBe("CLARIFICATION_REQUIRED");
  });

  it("applies clarified reason, time, and venue", () => {
    const clarified = applyNoticeClarification(baseNotice, {
      reasonText: "Synthetic relationship detail review",
      hearingTime: "10:40 AM",
      hearingVenue: "Navira Civic Demo Hall (mock)",
    });
    expect(clarified).toMatchObject({
      reason: "Synthetic relationship detail review",
      hearingTime: "10:40 AM",
      hearingVenue: "Navira Civic Demo Hall (mock)",
    });
  });

  it("does not change unrelated source facts during clarification", () => {
    const clarified = applyNoticeClarification(baseNotice, {
      reasonText: "Synthetic reason",
      hearingTime: "10:40 AM",
      hearingVenue: "Mock venue",
    });
    expect(clarified.syntheticNoticeReference).toBe(baseNotice.syntheticNoticeReference);
    expect(clarified.hearingDate).toBe(baseNotice.hearingDate);
    expect(clarified.status).toBe(baseNotice.status);
  });

  it("requires preparation while requested evidence remains incomplete", () => {
    const result = evaluateHearingReadiness({
      hearingDate: "2027-01-18",
      reason: "Synthetic reason",
      hearingTime: "10:40 AM",
      hearingVenue: "Mock venue",
      requestedEvidenceCount: 2,
      preparationItems: [{ status: "READY" }, { status: "NOT_READY" }],
      hasClarification: true,
    });
    expect(result.state).toBe("PREPARATION_REQUIRED");
    expect(result.readyCount).toBe(1);
  });

  it("becomes ready only when every requested item is ready", () => {
    const result = evaluateHearingReadiness({
      hearingDate: "2027-01-18",
      reason: "Synthetic reason",
      hearingTime: "10:40 AM",
      hearingVenue: "Mock venue",
      requestedEvidenceCount: 2,
      preparationItems: [{ status: "READY" }, { status: "READY" }],
      hasClarification: true,
    });
    expect(result.state).toBe("READY_FOR_HEARING");
  });

  it("never treats readiness as voter eligibility", () => {
    const result = evaluateHearingReadiness({
      hearingDate: "2027-01-18",
      reason: "Synthetic reason",
      hearingTime: "10:40 AM",
      hearingVenue: "Mock venue",
      requestedEvidenceCount: 1,
      preparationItems: [{ status: "READY" }],
      hasClarification: true,
    });
    expect(result.determinesEligibility).toBe(false);
    expect(JSON.stringify(result).toLowerCase()).not.toContain("eligible");
  });

  it("reset restores missing reason, time, and venue without changing the date", () => {
    const reset = resetHearingNoticeFacts({
      ...baseNotice,
      reason: "Synthetic reason",
      hearingTime: "10:40 AM",
      hearingVenue: "Mock venue",
    });
    expect(reset).toEqual(baseNotice);
  });

  it("uses MockSIRProvider as the only synthetic clarification source", async () => {
    const member: HouseholdMember = {
      id: "member-demo-anaya",
      householdId: "household-demo-riverstone",
      displayName: "Anaya Rao",
      relationship: "Parent",
      age: 58,
      syntheticEpic: "VR-DEMO-A-0001",
      state: "Synthetic State",
      assemblyConstituency: "Sample Nagar AC",
      partNumber: "14",
      pollingStation: "Synthetic station",
      createdAt: "2026-08-01T00:00:00.000Z",
    };
    const clarification = await new MockSIRProvider().requestNoticeClarification(
      member,
      "VR-NOTICE-DEMO-A-01",
    );
    expect(clarification?.source).toBe("MOCK_SIR_PROVIDER");
    expect(clarification?.requestedEvidence).toHaveLength(3);
  });
});
