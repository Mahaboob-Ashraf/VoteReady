import { validateDemoCredentials } from "@/lib/demo/demo-account";
import { clearDemoSession, establishDemoSession } from "@/lib/demo/demo-session";
import { NextResponse } from "next/server";
import { z } from "zod";

const loginInput = z.object({
  mobile: z.string().max(40),
  otp: z.string().max(20),
});

export async function POST(request: Request) {
  const parsed = loginInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter the displayed demo mobile and OTP." }, { status: 400 });
  }
  const validation = validateDemoCredentials(parsed.data.mobile, parsed.data.otp);
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.message, field: validation.field },
      { status: 401 },
    );
  }
  await establishDemoSession();
  return NextResponse.json({ ok: true, redirectUrl: "/setup" });
}

export async function DELETE() {
  await clearDemoSession();
  return NextResponse.json({ ok: true, redirectUrl: "/login" });
}
