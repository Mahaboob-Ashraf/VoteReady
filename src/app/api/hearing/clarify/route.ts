import { requestSyntheticNoticeClarification } from "@/server/services/hearing-rescue-service";
import { NextResponse } from "next/server";
import { z } from "zod";

const inputSchema = z.object({ memberId: z.string().min(1).max(100) });

export async function POST(request: Request) {
  let memberId: string;
  try {
    memberId = inputSchema.parse(await request.json()).memberId;
  } catch {
    return NextResponse.json({ error: "The clarification request was invalid." }, { status: 400 });
  }
  try {
    const clarified = await requestSyntheticNoticeClarification(memberId);
    if (!clarified) return NextResponse.json({ error: "Synthetic clarification is unavailable for this notice." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "The simulated official response could not be saved." }, { status: 500 });
  }
}
