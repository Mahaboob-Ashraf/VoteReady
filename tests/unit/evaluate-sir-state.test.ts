import type { SIRFacts } from "@/lib/domain/sir";
import { evaluateSIRState } from "@/lib/sir/evaluate-sir-state";
import { describe, expect, it } from "vitest";

const baseFacts: SIRFacts = {
  currentRollStatus: "FOUND",
  legacyMappingStatus: "NOT_REQUIRED",
  notice: {
    status: "NONE",
    syntheticNoticeReference: null,
    hearingDate: null,
    hearingTime: null,
    hearingVenue: null,
    reason: null,
  },
};

describe("evaluateSIRState", () => {
  it("returns a safe ready state when the current roll is found with no open issue", () => {
    const result = evaluateSIRState(baseFacts);
    expect(result.state).toBe("READY");
    expect(result.severity).toBe("safe");
  });

  it("prioritizes a scheduled hearing when a notice has a hearing date", () => {
    const result = evaluateSIRState({
      ...baseFacts,
      notice: {
        status: "ISSUED",
        syntheticNoticeReference: "VR-NOTICE-TEST-01",
        hearingDate: "2027-01-18",
        hearingTime: null,
        hearingVenue: null,
        reason: null,
      },
    });

    expect(result.state).toBe("HEARING_SCHEDULED");
    expect(result.explanation).toContain("did not provide a reason");
  });

  it("returns legacy mapping required when an older record must be linked", () => {
    const result = evaluateSIRState({ ...baseFacts, legacyMappingStatus: "REQUIRED" });
    expect(result.state).toBe("LEGACY_MAPPING_REQUIRED");
  });

  it("keeps a citizen-confirmed candidate separate from completed government mapping", () => {
    const result = evaluateSIRState({ ...baseFacts, legacyMappingStatus: "IN_PROGRESS" });
    expect(result.state).toBe("LEGACY_MAPPING_IN_PROGRESS");
    expect(result.citizenTitle).toContain("ready for official verification");
    expect(result.explanation).toContain("Government mapping has not been completed");
  });

  it("preserves uncertainty when a lookup cannot resolve the record", () => {
    const result = evaluateSIRState({
      ...baseFacts,
      currentRollStatus: "UNRESOLVED",
      notice: { ...baseFacts.notice, status: "UNRESOLVED" },
    });

    expect(result.state).toBe("UNKNOWN");
    expect(result.state).not.toBe("CURRENT_ROLL_NOT_FOUND");
    expect(result.explanation.toLowerCase()).not.toContain("has been deleted");
    expect(result.explanation).toContain("does not prove deletion");
    expect(result.explanation).toContain("does not prove there is no notice");
  });
});
