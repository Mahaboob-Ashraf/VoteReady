import { validateDemoMemberSelection } from "@/lib/demo/demo-account";
import { hasDemoSession, saveDemoSetupMemberIds } from "@/lib/demo/demo-session";
import { NextResponse } from "next/server";
import { z } from "zod";

const setupInput = z.object({ memberIds: z.array(z.string()).max(4) });

export async function POST(request: Request) {
  if (!(await hasDemoSession())) {
    return NextResponse.json({ error: "Sign in to the demo account before setting up a household." }, { status: 401 });
  }
  const parsed = setupInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose members from the supported demo household." }, { status: 400 });
  }
  const selection = validateDemoMemberSelection(parsed.data.memberIds);
  if (!selection.ok) {
    return NextResponse.json({ error: selection.message }, { status: 400 });
  }
  await saveDemoSetupMemberIds(selection.memberIds);
  return NextResponse.json({ ok: true, redirectUrl: "/start" });
}
