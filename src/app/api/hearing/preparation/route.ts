import { setHearingPreparationStatus } from "@/server/services/hearing-rescue-service";
import { NextResponse } from "next/server";
import { z } from "zod";

const inputSchema = z.object({
  memberId: z.string().min(1).max(100),
  itemId: z.string().min(1).max(100),
  status: z.enum(["NOT_READY", "READY"]),
});

export async function POST(request: Request) {
  let input: z.infer<typeof inputSchema>;
  try {
    input = inputSchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "The preparation update was invalid." }, { status: 400 });
  }
  try {
    const updated = await setHearingPreparationStatus(input);
    if (!updated) return NextResponse.json({ error: "That synthetic preparation item was not found." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "The preparation item could not be updated." }, { status: 500 });
  }
}
