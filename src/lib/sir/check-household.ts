import type {
  ActionItem,
  BloAssignment,
  HouseholdMember,
  NoticeFacts,
  NoticeReasonCategory,
  SIRFacts,
} from "@/lib/domain/sir";
import {
  applyNoticeClarification,
  evaluateHearingReadiness,
  type HearingReadinessAssessment,
} from "@/lib/hearing/evaluate-hearing-readiness";
import type { SIRProvider } from "@/lib/providers/sir-provider";
import { evaluateSIRState, type SIRAssessment } from "@/lib/sir/evaluate-sir-state";

export interface HouseholdCheckMember extends HouseholdMember {
  actionItems: ActionItem[];
  confirmedLegacyRecord: {
    id: string;
    syntheticLegacyId: string;
    displayNameEnglish: string;
  } | null;
  hearingWorkflow: {
    noticeId: string;
    clarification: {
      reasonCategory: NoticeReasonCategory;
      reasonText: string;
      hearingTime: string | null;
      hearingVenue: string | null;
    } | null;
    preparationItems: Array<{ status: "NOT_READY" | "READY" }>;
  } | null;
}

export interface CheckedHouseholdMember {
  member: HouseholdMember;
  assessment: SIRAssessment;
  facts: SIRFacts;
  notice: NoticeFacts;
  blo: BloAssignment | null;
  actionItems: ActionItem[];
  confirmedLegacyRecord: HouseholdCheckMember["confirmedLegacyRecord"];
  hearingReadiness: HearingReadinessAssessment | null;
}

export interface HouseholdCheckSummary {
  urgentActions: number;
  unresolvedRecords: number;
  upcomingHearings: number;
  legacyMappingIssues: number;
  officialAssignments: number;
}

const unresolvedNotice: NoticeFacts = {
  status: "UNRESOLVED",
  syntheticNoticeReference: null,
  hearingDate: null,
  hearingTime: null,
  hearingVenue: null,
  reason: null,
};

function callProvider<T>(lookup: () => Promise<T>): Promise<T> {
  return Promise.resolve().then(lookup);
}

async function checkMember(
  member: HouseholdCheckMember,
  provider: SIRProvider,
): Promise<CheckedHouseholdMember> {
  const [currentResult, legacyResult, noticeResult, bloResult] = await Promise.allSettled([
    callProvider(() => provider.getCurrentRollStatus(member)),
    callProvider(() => provider.getLegacyMappingStatus(member)),
    callProvider(() => provider.getNoticeStatus(member)),
    callProvider(() => provider.getBloAssignment(member)),
  ]);

  const factsUnavailable =
    currentResult.status === "rejected" ||
    legacyResult.status === "rejected" ||
    noticeResult.status === "rejected";

  const sourceNotice = noticeResult.status === "fulfilled" ? noticeResult.value : unresolvedNotice;
  const clarification = factsUnavailable ? null : member.hearingWorkflow?.clarification;
  const effectiveNotice = clarification
    ? applyNoticeClarification(sourceNotice, clarification)
    : sourceNotice;
  const facts: SIRFacts = factsUnavailable
    ? {
        currentRollStatus: "UNRESOLVED",
        legacyMappingStatus: "UNRESOLVED",
        notice: unresolvedNotice,
      }
    : {
        currentRollStatus: currentResult.value,
        legacyMappingStatus: member.confirmedLegacyRecord ? "IN_PROGRESS" : legacyResult.value,
        notice: effectiveNotice,
      };
  const hearingReadiness = member.hearingWorkflow
    ? evaluateHearingReadiness({
        hearingDate: facts.notice.hearingDate,
        reason: facts.notice.reason,
        hearingTime: facts.notice.hearingTime,
        hearingVenue: facts.notice.hearingVenue,
        requestedEvidenceCount: clarification
          ? member.hearingWorkflow.preparationItems.length
          : 0,
        preparationItems: member.hearingWorkflow.preparationItems,
        hasClarification: Boolean(clarification),
      })
    : null;

  return {
    member,
    facts,
    notice: facts.notice,
    blo: bloResult.status === "fulfilled" ? bloResult.value : null,
    actionItems: member.actionItems,
    confirmedLegacyRecord: member.confirmedLegacyRecord,
    hearingReadiness,
    assessment: evaluateSIRState(facts),
  };
}

export async function checkHouseholdMembers(
  members: ReadonlyArray<HouseholdCheckMember>,
  provider: SIRProvider,
): Promise<CheckedHouseholdMember[]> {
  return Promise.all(members.map((member) => checkMember(member, provider)));
}

export function summarizeHouseholdCheck(
  members: ReadonlyArray<CheckedHouseholdMember>,
): HouseholdCheckSummary {
  return {
    urgentActions: members.filter(({ assessment }) => assessment.severity === "urgent").length,
    unresolvedRecords: members.filter(({ assessment }) => assessment.state === "UNKNOWN").length,
    upcomingHearings: members.filter(({ notice }) => notice.hearingDate !== null).length,
    legacyMappingIssues: members.filter(
      ({ assessment }) => assessment.state === "LEGACY_MAPPING_REQUIRED",
    ).length,
    officialAssignments: new Set(members.flatMap(({ blo }) => (blo ? [blo.id] : []))).size,
  };
}
