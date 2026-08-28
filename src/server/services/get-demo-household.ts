import "server-only";

import type {
  Household,
} from "@/lib/domain/sir";
import { getPersistedDemoHousehold } from "@/lib/db/demo-household-repository";
import { MockSIRProvider } from "@/lib/providers/mock-sir-provider";
import type { SIRProvider } from "@/lib/providers/sir-provider";
import {
  checkHouseholdMembers,
  summarizeHouseholdCheck,
  type CheckedHouseholdMember,
  type HouseholdCheckSummary,
} from "@/lib/sir/check-household";
import {
  buildHouseholdActions,
  buildMemberJourney,
  groupOfficialAssignments,
  type HouseholdActionView,
  type MemberJourney,
  type OfficialGroup,
} from "@/lib/sir/member-journey";

export type MemberView = CheckedHouseholdMember;

export interface DemoHouseholdView {
  household: Household;
  members: MemberView[];
  actions: HouseholdActionView[];
  officialGroups: OfficialGroup[];
  summary: HouseholdCheckSummary;
}

export async function getDemoHouseholdView(
  provider: SIRProvider = new MockSIRProvider(),
  memberIds?: readonly string[],
): Promise<DemoHouseholdView> {
  const { household, members: householdMembers } = await getPersistedDemoHousehold();
  const selectedIds = memberIds ? new Set(memberIds) : null;

  const members = await checkHouseholdMembers(
    householdMembers.filter((member) => !selectedIds || selectedIds.has(member.id)),
    provider,
  );

  const officialGroups = groupOfficialAssignments(members);
  return {
    household,
    members,
    actions: buildHouseholdActions(members),
    officialGroups,
    summary: summarizeHouseholdCheck(members),
  };
}

export interface DemoMemberJourneyView extends MemberView {
  household: Household;
  journey: MemberJourney;
}

export async function getDemoMemberJourney(
  memberId: string,
  provider: SIRProvider = new MockSIRProvider(),
): Promise<DemoMemberJourneyView | null> {
  const view = await getDemoHouseholdView(provider);
  const member = view.members.find(({ member }) => member.id === memberId);
  if (!member) return null;

  return {
    ...member,
    household: view.household,
    journey: buildMemberJourney(
      member,
      view.officialGroups.filter(({ id }) => id !== "unassigned").map(({ id }) => id),
    ),
  };
}
