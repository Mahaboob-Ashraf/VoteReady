import { resetHearingDemo } from "@/server/services/hearing-rescue-service";
import { NextResponse } from "next/server";
import { z } from "zod";

const inputSchema = z.object({ memberId: z.string().min(1).max(100) });

export async function POST(request: Request) {
  let memberId: string;
  try {
    memberId = inputSchema.parse(await request.json()).memberId;
  } catch {
    return NextResponse.json({ error: "The reset request was invalid." }, { status: 400 });
  }
  try {
    const reset = await resetHearingDemo(memberId);
    if (!reset) return NextResponse.json({ error: "The synthetic hearing notice was not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "The hearing demo could not be reset." }, { status: 500 });
  }
}
