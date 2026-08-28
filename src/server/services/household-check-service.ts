import "server-only";

import { getPersistedDemoHousehold } from "@/lib/db/demo-household-repository";
import { MockSIRProvider } from "@/lib/providers/mock-sir-provider";
import type { SIRProvider } from "@/lib/providers/sir-provider";
import {
  buildHouseholdCheckResult,
  type HouseholdCheckResult,
} from "@/lib/sir/household-check-result";
import { getDemoHouseholdView } from "@/server/services/get-demo-household";

export interface DemoHouseholdSetup {
  household: { id: string; name: string };
  members: Array<{
    id: string;
    name: string;
    relationship: string;
    age: number;
    syntheticEpic: string;
  }>;
}

export async function getDemoHouseholdSetup(memberIds?: readonly string[]): Promise<DemoHouseholdSetup> {
  const { household, members } = await getPersistedDemoHousehold();
  const selectedIds = memberIds ? new Set(memberIds) : null;

  return {
    household: { id: household.id, name: household.name },
    members: members.filter((member) => !selectedIds || selectedIds.has(member.id)).map((member) => ({
      id: member.id,
      name: member.displayName,
      relationship: member.relationship,
      age: member.age,
      syntheticEpic: member.syntheticEpic,
    })),
  };
}

export async function runDemoHouseholdCheck(
  provider: SIRProvider = new MockSIRProvider(),
  memberIds?: readonly string[],
): Promise<HouseholdCheckResult> {
  return buildHouseholdCheckResult(await getDemoHouseholdView(provider, memberIds));
}
