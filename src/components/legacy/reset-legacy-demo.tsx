"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResetLegacyDemo({ memberId }: { memberId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function reset() {
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/legacy-match/reset", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberId }),
      });
      const result = (await response.json()) as { redirectUrl?: string; error?: string };
      if (!response.ok || !result.redirectUrl) throw new Error(result.error ?? "The demo could not be reset.");
      router.push(result.redirectUrl);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The demo could not be reset.");
      setPending(false);
    }
  }

  return (
    <div className="mt-7 rounded-2xl border border-[var(--line)] bg-[#f5f8f6] p-5">
      <p className="font-black">Run the demo again</p>
      <p className="mt-1 text-sm leading-6 text-[var(--muted)]">Reset removes VoteReady&apos;s synthetic match sessions only. It does not reseed or contact a government system.</p>
      <button type="button" disabled={pending} onClick={reset} className="mt-4 min-h-11 rounded-xl border-2 border-[var(--brand)] px-4 py-2 text-sm font-extrabold text-[var(--brand)] hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)] disabled:opacity-60">
        {pending ? "Resetting demo…" : "Reset old-record demo"}
      </button>
      {error && <p role="alert" className="mt-3 text-sm font-bold text-[var(--rose-ink)]">{error}</p>}
    </div>
  );
}
