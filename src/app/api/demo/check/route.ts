import { getDemoSetupMemberIds, hasDemoSession } from "@/lib/demo/demo-session";
import { runDemoHouseholdCheck } from "@/server/services/household-check-service";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const memberIds = (await hasDemoSession()) ? await getDemoSetupMemberIds() : undefined;
    if (memberIds && memberIds.length === 0) {
      return NextResponse.json(
        { error: "Choose at least one demo household member before running the check." },
        { status: 400 },
      );
    }
    return NextResponse.json({ result: await runDemoHouseholdCheck(undefined, memberIds) });
  } catch {
    return NextResponse.json(
      {
        error:
          "We couldn't complete the demo household check. Your demo data was not changed. Please try again.",
      },
      { status: 500 },
    );
  }
}
