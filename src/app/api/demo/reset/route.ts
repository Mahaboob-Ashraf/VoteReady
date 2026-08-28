import { resetDemoHousehold } from "@/server/services/demo-reset-service";
import { clearDemoSession } from "@/lib/demo/demo-session";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const reset = await resetDemoHousehold();
    if (!reset) {
      return NextResponse.json(
        { error: "The synthetic demo household is unavailable." },
        { status: 404 },
      );
    }
    const restartAccountJourney = new URL(request.url).searchParams.get("restart") === "1";
    if (restartAccountJourney) await clearDemoSession();
    return NextResponse.json({ ok: true, redirectUrl: restartAccountJourney ? "/login" : "/start" });
  } catch {
    return NextResponse.json(
      { error: "The demo could not be restored safely. Please try again." },
      { status: 500 },
    );
  }
}
