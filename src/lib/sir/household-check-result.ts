import type { Household } from "@/lib/domain/sir";
import type {
  CheckedHouseholdMember,
  HouseholdCheckSummary,
} from "@/lib/sir/check-household";

export interface HouseholdCheckResultMember {
  id: string;
  name: string;
  relationship: string;
  situationTitle: string;
  explanation: string;
  isUnknown: boolean;
}

export interface HouseholdCheckResult {
  householdName: string;
  votersChecked: number;
  distinctSituations: number;
  upcomingHearings: number;
  legacyMappingIssues: number;
  unresolvedRecords: number;
  officialAssignments: number;
  members: HouseholdCheckResultMember[];
}

export function buildHouseholdCheckResult(source: {
  household: Household;
  members: ReadonlyArray<CheckedHouseholdMember>;
  summary: HouseholdCheckSummary;
}): HouseholdCheckResult {
  const hearingMembers = source.members.filter(({ notice }) => notice.hearingDate !== null);
  const earliestHearingMember = [...hearingMembers].sort((left, right) =>
    (left.notice.hearingDate ?? "").localeCompare(right.notice.hearingDate ?? ""),
  )[0];

  const members = source.members.map(({ member, assessment }) => ({
      id: member.id,
      name: member.displayName,
      relationship: member.relationship,
      situationTitle:
        assessment.state === "HEARING_SCHEDULED"
          ? earliestHearingMember?.member.id === member.id
            ? "Earlier hearing scheduled"
            : "Hearing scheduled"
          : assessment.citizenTitle,
      explanation: assessment.explanation,
      isUnknown: assessment.state === "UNKNOWN",
    }));

  return {
    householdName: source.household.name,
    votersChecked: source.members.length,
    distinctSituations: new Set(members.map(({ situationTitle }) => situationTitle)).size,
    upcomingHearings: source.summary.upcomingHearings,
    legacyMappingIssues: source.summary.legacyMappingIssues,
    unresolvedRecords: source.summary.unresolvedRecords,
    officialAssignments: source.summary.officialAssignments,
    members,
  };
}
