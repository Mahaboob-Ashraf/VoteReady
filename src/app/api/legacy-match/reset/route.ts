import { resetLegacyDemo } from "@/server/services/legacy-match-service";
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
  const reset = await resetLegacyDemo(memberId);
  if (!reset) return NextResponse.json({ error: "The demo member could not be found." }, { status: 404 });
  return NextResponse.json({ redirectUrl: `/household/${memberId}/action` });
}
