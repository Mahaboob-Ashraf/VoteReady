import type { MemberSIRState, SIRFacts } from "@/lib/domain/sir";

export type SIRSeverity = "safe" | "attention" | "urgent" | "unresolved";

export interface SIRAssessment {
  state: MemberSIRState;
  severity: SIRSeverity;
  citizenTitle: string;
  explanation: string;
  nextAction: string;
}

export function evaluateSIRState(facts: SIRFacts): SIRAssessment {
  if (
    facts.currentRollStatus === "UNRESOLVED" ||
    facts.notice.status === "UNRESOLVED"
  ) {
    return {
      state: "UNKNOWN",
      severity: "unresolved",
      citizenTitle: "Status could not be confirmed",
      explanation:
        "We couldn't verify this voter's current record. This does not prove deletion, and it does not prove there is no notice.",
      nextAction:
        "Check another official source or contact the assigned election official.",
    };
  }

  if (facts.notice.status === "ISSUED" && facts.notice.hearingDate) {
    const missingReason = facts.notice.reason === null;
    return {
      state: "HEARING_SCHEDULED",
      severity: "urgent",
      citizenTitle: "SIR hearing scheduled",
      explanation: missingReason
        ? "A hearing date is available. The source did not provide a reason for this notice."
        : `A hearing date is available. The stated reason is: ${facts.notice.reason}.`,
      nextAction: "Review the notice details and prepare for the hearing.",
    };
  }

  if (facts.legacyMappingStatus === "REQUIRED") {
    return {
      state: "LEGACY_MAPPING_REQUIRED",
      severity: "attention",
      citizenTitle: "Old voter record needs to be linked",
      explanation:
        "The current record was found, but a parent's older electoral record still needs to be located.",
      nextAction: "Find the parent's old electoral-roll entry using an official source.",
    };
  }

  if (facts.legacyMappingStatus === "IN_PROGRESS") {
    return {
      state: "LEGACY_MAPPING_IN_PROGRESS",
      severity: "attention",
      citizenTitle: "Legacy record found — ready for official verification",
      explanation:
        "A historical record candidate was confirmed in VoteReady. Government mapping has not been completed.",
      nextAction: "Keep the synthetic reference ready for verification through an official source.",
    };
  }

  if (facts.notice.status === "ISSUED") {
    return {
      state: "NOTICE_ISSUED",
      severity: "urgent",
      citizenTitle: "SIR notice needs attention",
      explanation: "A notice is shown, but no hearing date was provided by the source.",
      nextAction: "Verify the notice through an official source or assigned election official.",
    };
  }

  if (facts.currentRollStatus === "NOT_FOUND") {
    return {
      state: "CURRENT_ROLL_NOT_FOUND",
      severity: "attention",
      citizenTitle: "Current voter record was not found",
      explanation:
        "The available lookup did not find a current record. This alone does not establish legal deletion.",
      nextAction: "Verify the record through another official source.",
    };
  }

  return {
    state: "READY",
    severity: "safe",
    citizenTitle: "No action needed right now",
    explanation: "The current mock roll record was found and no open issue is shown.",
    nextAction: "Keep voter details handy and check again if official information changes.",
  };
}
