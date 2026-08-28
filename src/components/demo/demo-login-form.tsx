"use client";

import { DEMO_ACCOUNT } from "@/lib/demo/demo-account";
import { ArrowRight, KeyRound, Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function DemoLoginForm() {
  const router = useRouter();
  const [mobile, setMobile] = useState<string>(DEMO_ACCOUNT.mobileDisplay);
  const [otp, setOtp] = useState<string>(DEMO_ACCOUNT.otp);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/demo/session", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ mobile, otp }),
      });
      const result = (await response.json()) as { redirectUrl?: string; error?: string };
      if (!response.ok || !result.redirectUrl) throw new Error(result.error ?? "The demo sign-in could not be completed.");
      router.push(result.redirectUrl);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The demo sign-in could not be completed.");
      setPending(false);
    }
  }

  return (
    <form onSubmit={signIn} className="rounded-[24px] border border-[var(--line)] bg-white p-6 shadow-[0_18px_55px_rgba(22,53,47,0.08)] sm:p-8">
      <div className="rounded-2xl bg-[var(--mint)] p-4 text-sm leading-6 text-[var(--brand-dark)]">
        <p className="font-black">Reviewer demo credentials</p>
        <dl className="mt-3 grid grid-cols-2 gap-3">
          <div><dt className="text-xs font-bold uppercase tracking-wide">Mobile</dt><dd className="mt-1 font-black">{DEMO_ACCOUNT.mobileDisplay}</dd></div>
          <div><dt className="text-xs font-bold uppercase tracking-wide">OTP</dt><dd className="mt-1 font-black tracking-[0.18em]">{DEMO_ACCOUNT.otp}</dd></div>
        </dl>
      </div>

      <label htmlFor="demo-mobile" className="mt-6 block text-sm font-extrabold">Demo mobile</label>
      <div className="relative mt-2">
        <Smartphone aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--brand)]" size={19} />
        <input id="demo-mobile" name="mobile" type="tel" inputMode="tel" autoComplete="off" required value={mobile} onChange={(event) => setMobile(event.target.value)} className="min-h-13 w-full rounded-xl border border-[var(--line)] bg-[#f8faf7] py-3 pl-12 pr-4 text-base font-bold focus-visible:outline-3 focus-visible:outline-[var(--brand)]" />
      </div>

      <label htmlFor="demo-otp" className="mt-5 block text-sm font-extrabold">Demo OTP</label>
      <div className="relative mt-2">
        <KeyRound aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--brand)]" size={19} />
        <input id="demo-otp" name="otp" type="text" inputMode="numeric" autoComplete="one-time-code" required value={otp} onChange={(event) => setOtp(event.target.value)} className="min-h-13 w-full rounded-xl border border-[var(--line)] bg-[#f8faf7] py-3 pl-12 pr-4 text-base font-bold tracking-[0.18em] focus-visible:outline-3 focus-visible:outline-[var(--brand)]" />
      </div>

      <p className="mt-4 text-sm leading-6 text-[var(--muted)]">No SMS is sent. These visible credentials work only inside this synthetic prototype.</p>
      {error && <p role="alert" aria-live="assertive" className="mt-4 rounded-xl bg-[var(--rose)] p-4 text-sm font-bold text-[var(--rose-ink)]">{error}</p>}
      <button type="submit" disabled={pending} className="mt-6 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-base font-extrabold text-white shadow-[0_8px_24px_rgba(20,108,90,0.2)] transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-wait disabled:opacity-60">
        {pending ? "Signing in…" : "Sign in"}
        {!pending && <ArrowRight aria-hidden="true" size={19} />}
      </button>
    </form>
  );
}
