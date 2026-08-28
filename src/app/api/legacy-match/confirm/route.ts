import { confirmLegacyCandidate } from "@/server/services/legacy-match-service";
import { NextResponse } from "next/server";
import { z } from "zod";

const inputSchema = z.object({
  memberId: z.string().min(1).max(100),
  sessionId: z.string().min(1).max(100),
  recordId: z.string().min(1).max(100),
});

export async function POST(request: Request) {
  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "The confirmation request was invalid." }, { status: 400 });
  }
  const confirmed = await confirmLegacyCandidate(input);
  if (!confirmed) return NextResponse.json({ error: "That synthetic candidate was not found." }, { status: 404 });
  return NextResponse.json({ redirectUrl: `/household/${input.memberId}` });
}
