import type { NoticeFacts, NoticeReasonCategory } from "@/lib/domain/sir";

export const hearingReadinessStates = [
  "DETAILS_INCOMPLETE",
  "CLARIFICATION_REQUIRED",
  "PREPARATION_REQUIRED",
  "READY_FOR_HEARING",
] as const;

export type HearingReadinessState = (typeof hearingReadinessStates)[number];

export interface HearingReadinessInput {
  hearingDate: string | null;
  reason: string | null;
  hearingTime: string | null;
  hearingVenue: string | null;
  requestedEvidenceCount: number;
  preparationItems: ReadonlyArray<{ status: "NOT_READY" | "READY" }>;
  hasClarification: boolean;
}

export interface HearingReadinessAssessment {
  state: HearingReadinessState;
  readyCount: number;
  totalCount: number;
  citizenLabel: string;
  explanation: string;
  determinesEligibility: false;
  hasClarification: boolean;
}

export function evaluateHearingReadiness(
  input: HearingReadinessInput,
): HearingReadinessAssessment {
  const readyCount = input.preparationItems.filter(({ status }) => status === "READY").length;
  const totalCount = input.requestedEvidenceCount;
  const base = {
    readyCount,
    totalCount,
    determinesEligibility: false as const,
    hasClarification: input.hasClarification,
  };

  if (!input.hearingDate) {
    return {
      ...base,
      state: "DETAILS_INCOMPLETE",
      citizenLabel: "Hearing details incomplete",
      explanation: "A hearing date has not been confirmed.",
    };
  }

  if (!input.reason || !input.hearingTime || !input.hearingVenue || totalCount === 0) {
    return {
      ...base,
      state: "CLARIFICATION_REQUIRED",
      citizenLabel: "Clarification required",
      explanation: "Reason, time, venue, and requested evidence must be known before preparation.",
    };
  }

  if (input.preparationItems.length !== totalCount || readyCount !== totalCount) {
    return {
      ...base,
      state: "PREPARATION_REQUIRED",
      citizenLabel: "Preparation required",
      explanation: `${readyCount} of ${totalCount} requested preparation items are ready.`,
    };
  }

  return {
    ...base,
    state: "READY_FOR_HEARING",
    citizenLabel: "Ready for hearing",
    explanation: "Every item requested in the demo clarification is marked ready.",
  };
}

export function applyNoticeClarification(
  notice: NoticeFacts,
  clarification: { reasonText: string; hearingTime: string | null; hearingVenue: string | null },
): NoticeFacts {
  return {
    ...notice,
    reason: clarification.reasonText,
    hearingTime: clarification.hearingTime,
    hearingVenue: clarification.hearingVenue,
  };
}

export function resetHearingNoticeFacts(notice: NoticeFacts): NoticeFacts {
  return { ...notice, reason: null, hearingTime: null, hearingVenue: null };
}

export function explainNoticeReason(category: NoticeReasonCategory): string {
  const explanations = {
    LEGACY_MAPPING_UNRESOLVED:
      "An earlier synthetic family record could not be connected automatically, so the relationship needs review.",
    DEMOGRAPHIC_DETAIL_MISMATCH:
      "A detail differs between two synthetic records, so the election official needs it confirmed.",
    RELATIONSHIP_DETAIL_MISMATCH:
      "A household relationship could not be confirmed from the available synthetic records.",
    OTHER_REQUIRES_CLARIFICATION:
      "The demo clarification did not place this request in another supported category.",
  } as const;
  return explanations[category];
}
