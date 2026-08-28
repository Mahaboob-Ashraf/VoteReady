import type {
  ActionItem,
  BloAssignment,
  HouseholdMember,
  SIRFacts,
} from "@/lib/domain/sir";
import type { SIRAssessment, SIRSeverity } from "@/lib/sir/evaluate-sir-state";
import type { HearingReadinessAssessment } from "@/lib/hearing/evaluate-hearing-readiness";
import { citizenDemoLabel } from "@/lib/utils/citizen-demo-label";

export type FactSemantic = "confirmed" | "attention" | "unknown" | "derived";
export type FactProvenance = "synthetic-source" | "voteready-rules" | "unavailable";

export interface StatusFact {
  label: string;
  value: string;
  semantic: FactSemantic;
  provenance: FactProvenance;
}

export interface TimelineStep {
  label: string;
  detail: string;
  state: "complete" | "attention" | "unknown" | "next";
  date: string | null;
}

export interface PrimaryMemberAction {
  title: string;
  rationale: string;
  deadline: string | null;
  unknown: string;
  ctaLabel: string;
  href: string;
  steps: string[];
  prototypeNote: string | null;
}

export interface JourneyAlert {
  title: string;
  body: string;
  tone: "warning" | "unresolved" | "coordination";
}

export interface HearingDetails {
  date: string;
  time: string | null;
  venue: string | null;
  noticeReference: string | null;
  reason: string | null;
}

export interface MemberJourney {
  mainMessage: string;
  oneLineExplanation: string;
  severity: SIRSeverity;
  facts: StatusFact[];
  timeline: TimelineStep[];
  primaryAction: PrimaryMemberAction;
  hasDifferentOfficialAssignment: boolean;
  persistedActions: ActionItem[];
  alerts: JourneyAlert[];
  hearing: HearingDetails | null;
}

export interface MemberJourneySource {
  member: HouseholdMember;
  facts: SIRFacts;
  assessment: SIRAssessment;
  blo: BloAssignment | null;
  actionItems: ActionItem[];
  hearingReadiness?: HearingReadinessAssessment | null;
}

function currentRollFact(status: SIRFacts["currentRollStatus"]): StatusFact {
  if (status === "FOUND") {
    return {
      label: "Current electoral roll",
      value: "Record found",
      semantic: "confirmed",
      provenance: "synthetic-source",
    };
  }
  if (status === "NOT_FOUND") {
    return {
      label: "Current electoral roll",
      value: "Not found in this lookup",
      semantic: "attention",
      provenance: "synthetic-source",
    };
  }
  return {
    label: "Current electoral roll",
    value: "Could not confirm",
    semantic: "unknown",
    provenance: "unavailable",
  };
}

function legacyFact(status: SIRFacts["legacyMappingStatus"]): StatusFact {
  const values = {
    NOT_REQUIRED: ["No mapping issue shown", "confirmed", "synthetic-source"],
    REQUIRED: ["Old family record needs linking", "attention", "synthetic-source"],
    IN_PROGRESS: ["Record linking in progress", "attention", "synthetic-source"],
    UNRESOLVED: ["Could not confirm", "unknown", "unavailable"],
  } as const;
  const [value, semantic, provenance] = values[status];
  return { label: "Historical SIR mapping", value, semantic, provenance };
}

function noticeFact(status: SIRFacts["notice"]["status"]): StatusFact {
  const values = {
    ISSUED: ["Notice found", "confirmed", "synthetic-source"],
    NONE: ["No notice shown in the source", "confirmed", "synthetic-source"],
    UNRESOLVED: ["Could not confirm", "unknown", "unavailable"],
  } as const;
  const [value, semantic, provenance] = values[status];
  return { label: "Notice status", value, semantic, provenance };
}

function buildPrimaryAction(source: MemberJourneySource): PrimaryMemberAction {
  const { member, facts, assessment } = source;
  const href = `/household/${member.id}/action`;

  if (assessment.state === "HEARING_SCHEDULED") {
    if (source.hearingReadiness?.state === "READY_FOR_HEARING") {
      return {
        title: "Ready for hearing",
        rationale:
          "Every item requested in the demo clarification is marked ready in VoteReady.",
        deadline: facts.notice.hearingDate,
        unknown: "VoteReady preparation does not mean the voter is eligible or that evidence was officially accepted.",
        ctaLabel: "Review hearing readiness",
        href,
        steps: [
          "Review the synthetic hearing time and venue once more.",
          "Keep each requested preparation item together.",
          "Confirm any last-minute change through an authorized official source.",
        ],
        prototypeNote: null,
      };
    }
    if (source.hearingReadiness?.state === "PREPARATION_REQUIRED") {
      const remaining = source.hearingReadiness.totalCount - source.hearingReadiness.readyCount;
      return {
        title: `Prepare ${remaining} requested ${remaining === 1 ? "item" : "items"}`,
        rationale:
          "The simulated official clarification supplied the hearing details and requested evidence. Mark each synthetic preparation item when ready.",
        deadline: facts.notice.hearingDate,
        unknown: "VoteReady does not know whether an official will accept any evidence.",
        ctaLabel: "Continue preparation",
        href,
        steps: [
          "Review the clarified hearing date, time, venue, and reason.",
          "Prepare only the evidence named in the demo clarification.",
          "Mark each demo item ready after checking it.",
        ],
        prototypeNote: null,
      };
    }
    if (facts.notice.reason === null) {
      return {
        title: "Confirm hearing details, then prepare",
        rationale:
          "Confirm the notice reason, hearing time and venue, and required documents with the assigned election official before preparing evidence.",
        deadline: facts.notice.hearingDate,
        unknown: "VoteReady does not know the notice reason or which documents are required.",
        ctaLabel: "Prepare for hearing",
        href,
        steps: [
          "Keep the synthetic notice reference and hearing date together.",
          "Confirm the reason, time, venue, and required documents with the assigned election official.",
          "Only prepare evidence after those missing details are confirmed.",
        ],
        prototypeNote: null,
      };
    }
    return {
      title: "Prepare for the SIR hearing",
      rationale: "The hearing has a confirmed synthetic date, so this household action comes first.",
      deadline: facts.notice.hearingDate,
      unknown: "VoteReady does not confirm which documents the official will require.",
      ctaLabel: "Prepare for hearing",
      href,
      steps: [
        "Review the synthetic notice reference, date, time, and venue.",
        "Confirm which documents are required with the assigned election official.",
        "Plan travel and arrival for the known hearing date.",
      ],
      prototypeNote: null,
    };
  }

  if (assessment.state === "LEGACY_MAPPING_REQUIRED") {
    return {
      title: "Find the old family voter record",
      rationale:
        "A parent or relative's previous SIR record may need to be located and confirmed before the mapping can be completed.",
      deadline: null,
      unknown: "VoteReady has not matched a historical family record yet.",
      ctaLabel: "Find old record",
      href,
      steps: [
        "Note the parent or relative whose historical record may be relevant.",
        "Gather any old electoral-roll reference already available to the family.",
        "Wait for the matching step before treating any possible record as confirmed.",
      ],
      prototypeNote: "AI reads the image; VoteReady's deterministic rules rank possible records.",
    };
  }

  if (assessment.state === "LEGACY_MAPPING_IN_PROGRESS") {
    return {
      title: "Prepare the candidate for official verification",
      rationale:
        "You confirmed a possible historical record in VoteReady. This does not complete government mapping.",
      deadline: null,
      unknown: "Only an authorized official source can verify or complete the mapping.",
      ctaLabel: "Review confirmed candidate",
      href,
      steps: [
        "Keep the synthetic historical-record reference available.",
        "Verify the candidate through an authorized official source.",
        "Do not treat this VoteReady match as an official identity decision.",
      ],
      prototypeNote: null,
    };
  }

  if (assessment.state === "UNKNOWN") {
    return {
      title: "Verify through another official source",
      rationale:
        "The current-roll and notice checks were unresolved, so another verification step is required.",
      deadline: null,
      unknown: "VoteReady cannot confirm the current record or whether a notice exists.",
      ctaLabel: "See verification steps",
      href,
      steps: [
        "Check the published electoral roll through an official source.",
        "Ask the assigned election official to verify both current-record and notice status.",
        "Keep the result unresolved until an official source confirms it.",
      ],
      prototypeNote: null,
    };
  }

  return {
    title: assessment.nextAction,
    rationale: "Following the next deterministic step keeps this household record up to date.",
    deadline: facts.notice.hearingDate,
    unknown: "VoteReady only knows what the available demo record provides.",
    ctaLabel: "View next step",
    href,
    steps: ["Review the available synthetic status.", "Verify any change through an official source."],
    prototypeNote: null,
  };
}

function mainMessage(source: MemberJourneySource): string {
  if (source.assessment.state === "HEARING_SCHEDULED") {
    if (source.hearingReadiness?.state === "READY_FOR_HEARING") {
      return "Your synthetic hearing preparation is ready.";
    }
    return "You have an SIR hearing scheduled.";
  }
  if (source.assessment.state === "LEGACY_MAPPING_REQUIRED") {
    return "Your old family voter record still needs to be linked.";
  }
  if (source.assessment.state === "LEGACY_MAPPING_IN_PROGRESS") {
    return "A possible old family voter record has been confirmed in VoteReady.";
  }
  if (source.assessment.state === "UNKNOWN") {
    return "We could not confirm this voter's current SIR status.";
  }
  return source.assessment.citizenTitle;
}

export function buildMemberJourney(
  source: MemberJourneySource,
  householdOfficialIds: string[],
): MemberJourney {
  const { member, facts, assessment, blo } = source;
  const hearingFact: StatusFact = facts.notice.hearingDate
    ? {
        label: "Hearing",
        value: "Date available",
        semantic: "confirmed",
        provenance: "synthetic-source",
      }
    : {
        label: "Hearing",
        value: facts.notice.status === "UNRESOLVED" ? "Could not confirm" : "No date provided",
        semantic: "unknown",
        provenance: "unavailable",
      };

  const factsList: StatusFact[] = [
    currentRollFact(facts.currentRollStatus),
    legacyFact(facts.legacyMappingStatus),
    noticeFact(facts.notice.status),
    hearingFact,
    {
      label: "Polling part",
      value: `Part ${member.partNumber}`,
      semantic: "confirmed",
      provenance: "synthetic-source",
    },
    {
      label: "Polling station",
      value: citizenDemoLabel(member.pollingStation),
      semantic: "confirmed",
      provenance: "synthetic-source",
    },
    {
      label: "Election official",
      value: blo ? citizenDemoLabel(blo.displayLabel) : "Assignment unavailable",
      semantic: blo ? "confirmed" : "unknown",
      provenance: blo ? "synthetic-source" : "unavailable",
    },
    {
      label: "VoteReady guidance",
      value: assessment.nextAction,
      semantic: "derived",
      provenance: "voteready-rules",
    },
  ];

  const timeline: TimelineStep[] = [
    {
      label: "Current voter record checked",
      detail:
        facts.currentRollStatus === "FOUND"
          ? "Found"
          : facts.currentRollStatus === "NOT_FOUND"
            ? "Not found in this lookup"
            : "Could not confirm",
      state:
        facts.currentRollStatus === "FOUND"
          ? "complete"
          : facts.currentRollStatus === "UNRESOLVED"
            ? "unknown"
            : "attention",
      date: null,
    },
    {
      label: "Historical mapping checked",
      detail: legacyFact(facts.legacyMappingStatus).value,
      state:
        facts.legacyMappingStatus === "NOT_REQUIRED"
          ? "complete"
          : facts.legacyMappingStatus === "UNRESOLVED"
            ? "unknown"
            : "attention",
      date: null,
    },
    {
      label: "Notice status checked",
      detail: noticeFact(facts.notice.status).value,
      state:
        facts.notice.status === "ISSUED"
          ? "complete"
          : facts.notice.status === "UNRESOLVED"
            ? "unknown"
            : "complete",
      date: null,
    },
    {
      label: "Hearing",
      detail: facts.notice.hearingDate ? "Scheduled" : "No confirmed date",
      state: facts.notice.hearingDate ? "attention" : "unknown",
      date: facts.notice.hearingDate,
    },
    {
      label: "Next step",
      detail: buildPrimaryAction(source).title,
      state: "next",
      date: null,
    },
  ];

  if (assessment.state === "HEARING_SCHEDULED" && source.hearingReadiness) {
    const readiness = source.hearingReadiness;
    timeline.splice(timeline.length - 1, 0,
      {
        label: "Notice reason",
        detail: facts.notice.reason ?? "Not provided",
        state: facts.notice.reason ? "complete" : "unknown",
        date: null,
      },
      {
        label: "Synthetic clarification",
        detail: readiness.hasClarification ? "Received for this demo" : "Not requested yet",
        state: readiness.hasClarification ? "complete" : "unknown",
        date: null,
      },
      {
        label: "Hearing preparation",
        detail: readiness.totalCount
          ? `${readiness.readyCount} of ${readiness.totalCount} ready`
          : "Requirements not yet supplied",
        state:
          readiness.state === "READY_FOR_HEARING"
            ? "complete"
            : readiness.totalCount
              ? "attention"
              : "unknown",
        date: null,
      },
      {
        label: "Ready for hearing",
        detail: readiness.state === "READY_FOR_HEARING" ? "Ready" : "Not yet",
        state: readiness.state === "READY_FOR_HEARING" ? "complete" : "next",
        date: null,
      },
    );
  }

  const alerts: JourneyAlert[] = [];
  if (assessment.state === "UNKNOWN") {
    alerts.push({
      title: "Unresolved does not mean deleted",
      body:
        "This does NOT prove that the voter has been deleted. This does NOT prove that no notice exists.",
      tone: "unresolved",
    });
  }
  if (facts.notice.status === "ISSUED" && facts.notice.reason === null) {
    alerts.push({
      title: "Notice reason unavailable",
      body: "The source did not provide a reason for this notice.",
      tone: "warning",
    });
  }
  const hasDifferentOfficialAssignment = Boolean(
    blo && householdOfficialIds.some((officialId) => officialId !== blo.id),
  );
  if (hasDifferentOfficialAssignment) {
    alerts.push({
      title: "Different household assignment",
      body:
        "This family member has a different election-official assignment from other members of the household.",
      tone: "coordination",
    });
  }

  return {
    mainMessage: mainMessage(source),
    oneLineExplanation: assessment.explanation,
    severity: assessment.severity,
    facts: factsList,
    timeline,
    primaryAction: buildPrimaryAction(source),
    hasDifferentOfficialAssignment,
    persistedActions: source.actionItems.filter(({ status }) => status !== "COMPLETE"),
    alerts,
    hearing: facts.notice.hearingDate
      ? {
          date: facts.notice.hearingDate,
          time: facts.notice.hearingTime,
          venue: facts.notice.hearingVenue,
          noticeReference: facts.notice.syntheticNoticeReference,
          reason: facts.notice.reason,
        }
      : null,
  };
}

export interface HouseholdActionView {
  memberId: string;
  memberName: string;
  relationship: string;
  priorityLabel: "Urgent" | "Next" | "Needs attention" | "Unresolved";
  context: string;
  action: string;
  dueDate: string | null;
  href: string;
  severity: SIRSeverity;
}

const urgencyWeight = { HIGH: 3, MEDIUM: 2, LOW: 1 } as const;

export function buildHouseholdActions(sources: MemberJourneySource[]): HouseholdActionView[] {
  const ranked = sources
    .map((source) => {
      const openAction = source.actionItems.find(({ status }) => status !== "COMPLETE");
      const dueDate = openAction?.dueDate ?? source.facts.notice.hearingDate;
      const urgency = openAction?.urgency ?? (source.assessment.severity === "urgent" ? "HIGH" : "MEDIUM");
      const primary = buildPrimaryAction(source);
      const context = source.facts.notice.hearingDate
        ? source.hearingReadiness?.state === "READY_FOR_HEARING"
          ? "Hearing preparation complete"
          : "Hearing scheduled"
        : source.assessment.state === "LEGACY_MAPPING_REQUIRED"
          ? "Historical mapping incomplete"
          : source.assessment.state === "UNKNOWN"
            ? "Status could not be confirmed"
            : source.assessment.citizenTitle;

      return { source, primary, dueDate, urgency, context };
    })
    .sort((left, right) => {
      const urgencyDifference = urgencyWeight[right.urgency] - urgencyWeight[left.urgency];
      if (urgencyDifference !== 0) return urgencyDifference;
      if (left.dueDate && right.dueDate) return left.dueDate.localeCompare(right.dueDate);
      if (left.dueDate) return -1;
      if (right.dueDate) return 1;
      if (left.source.assessment.state === "UNKNOWN") return 1;
      if (right.source.assessment.state === "UNKNOWN") return -1;
      return left.source.member.displayName.localeCompare(right.source.member.displayName);
    });

  let highPriorityIndex = 0;
  return ranked.map(({ source, primary, dueDate, urgency, context }) => {
    let priorityLabel: HouseholdActionView["priorityLabel"];
    if (urgency === "HIGH") {
      priorityLabel = highPriorityIndex === 0 ? "Urgent" : "Next";
      highPriorityIndex += 1;
    } else if (source.assessment.state === "UNKNOWN") {
      priorityLabel = "Unresolved";
    } else {
      priorityLabel = "Needs attention";
    }

    return {
      memberId: source.member.id,
      memberName: source.member.displayName,
      relationship: source.member.relationship,
      priorityLabel,
      context,
      action: primary.title,
      dueDate,
      href: primary.href,
      severity: source.assessment.severity,
    };
  });
}

export interface OfficialGroup {
  id: string;
  label: string;
  members: Array<{ id: string; name: string; partNumber: string }>;
}

export function groupOfficialAssignments(
  sources: Array<Pick<MemberJourneySource, "member" | "blo">>,
): OfficialGroup[] {
  const groups = new Map<string, OfficialGroup>();
  for (const { member, blo } of sources) {
    const id = blo?.id ?? "unassigned";
    const group = groups.get(id) ?? {
      id,
      label: blo ? citizenDemoLabel(blo.displayLabel) : "Assignment unavailable",
      members: [],
    };
    group.members.push({ id: member.id, name: member.displayName, partNumber: member.partNumber });
    groups.set(id, group);
  }
  return [...groups.values()];
}
