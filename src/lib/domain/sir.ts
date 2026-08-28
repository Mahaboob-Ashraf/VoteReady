export const memberSIRStates = [
  "READY",
  "CURRENT_ROLL_FOUND",
  "CURRENT_ROLL_NOT_FOUND",
  "LEGACY_MAPPING_REQUIRED",
  "LEGACY_MAPPING_IN_PROGRESS",
  "NOTICE_ISSUED",
  "HEARING_SCHEDULED",
  "WAITING_FOR_VERIFICATION",
  "ACTION_REQUIRED",
  "UNKNOWN",
] as const;

export type MemberSIRState = (typeof memberSIRStates)[number];

export type CurrentRollStatus = "FOUND" | "NOT_FOUND" | "UNRESOLVED";
export type LegacyMappingStatus =
  | "NOT_REQUIRED"
  | "REQUIRED"
  | "IN_PROGRESS"
  | "UNRESOLVED";
export type NoticeLookupStatus = "NONE" | "ISSUED" | "UNRESOLVED";

export interface NoticeFacts {
  status: NoticeLookupStatus;
  syntheticNoticeReference: string | null;
  hearingDate: string | null;
  hearingTime: string | null;
  hearingVenue: string | null;
  reason: string | null;
}

export const noticeReasonCategories = [
  "LEGACY_MAPPING_UNRESOLVED",
  "DEMOGRAPHIC_DETAIL_MISMATCH",
  "RELATIONSHIP_DETAIL_MISMATCH",
  "OTHER_REQUIRES_CLARIFICATION",
] as const;

export type NoticeReasonCategory = (typeof noticeReasonCategories)[number];

export interface RequestedEvidenceFact {
  itemKey: string;
  title: string;
  description: string;
}

export interface NoticeClarificationFacts {
  reasonCategory: NoticeReasonCategory;
  reasonText: string;
  hearingTime: string | null;
  hearingVenue: string | null;
  requestedEvidence: RequestedEvidenceFact[];
  source: "MOCK_SIR_PROVIDER";
}

export interface SIRFacts {
  currentRollStatus: CurrentRollStatus;
  legacyMappingStatus: LegacyMappingStatus;
  notice: NoticeFacts;
}

export interface Household {
  id: string;
  name: string;
  createdAt: string;
}

export interface HouseholdMember {
  id: string;
  householdId: string;
  displayName: string;
  relationship: string;
  age: number;
  syntheticEpic: string;
  state: string;
  assemblyConstituency: string;
  partNumber: string;
  pollingStation: string;
  createdAt: string;
}

export interface BloAssignment {
  id: string;
  displayLabel: string;
  isSynthetic: true;
}

export interface Notice {
  id: string;
  memberId: string;
  syntheticNoticeReference: string;
  hearingDate: string | null;
  hearingTime: string | null;
  hearingVenue: string | null;
  reason: string | null;
  sourceStatus: "ISSUED" | "UNRESOLVED";
  createdAt: string;
}

export interface ActionItem {
  id: string;
  memberId: string;
  type: "ATTEND_HEARING" | "FIND_LEGACY_RECORD" | "VERIFY_RECORD" | "CONTACT_ELECTION_OFFICIAL" | "OTHER";
  title: string;
  description: string;
  urgency: "LOW" | "MEDIUM" | "HIGH";
  status: "OPEN" | "IN_PROGRESS" | "COMPLETE";
  dueDate: string | null;
  createdAt: string;
}
