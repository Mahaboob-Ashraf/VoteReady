"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ConfirmLegacyCandidate({ memberId, sessionId, recordId }: { memberId: string; sessionId: string; recordId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/legacy-match/confirm", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberId, sessionId, recordId }),
      });
      const result = (await response.json()) as { redirectUrl?: string; error?: string };
      if (!response.ok || !result.redirectUrl) throw new Error(result.error ?? "The candidate could not be confirmed.");
      router.push(result.redirectUrl);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The candidate could not be confirmed.");
      setPending(false);
    }
  }

  return (
    <section aria-labelledby="confirm-heading" className="mt-8 rounded-2xl bg-[var(--brand-dark)] p-5 text-white sm:p-7">
      <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[#a9dfca]">Your decision</p>
      <h2 id="confirm-heading" className="mt-2 text-2xl font-black">Confirm the match</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[#d9ebe4]">Is this the same person as the record in the image? Your choice is saved only in VoteReady; it does not complete government mapping.</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="button" disabled={pending} onClick={confirm} className="min-h-12 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[var(--brand-dark)] hover:bg-[#eef8f3] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white disabled:opacity-60">
          {pending ? "Confirming…" : "Yes, this is the record"}
        </button>
        <Link href={`/household/${memberId}/legacy/${sessionId}`} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/40 px-5 py-3 text-sm font-extrabold hover:bg-white/10 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white">
          No, show other matches
        </Link>
      </div>
      {error && <p role="alert" className="mt-4 text-sm font-bold text-[#ffd3c9]">{error}</p>}
    </section>
  );
}
