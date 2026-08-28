"use client";

import { RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ResetDemoHousehold() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function reset() {
    if (pending) return;
    setPending(true);
    setMessage(null);
    setError(null);
    try {
      const response = await fetch("/api/demo/reset", { method: "POST" });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The demo could not be restored.");
      setMessage("Demo household restored to its starting state.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The demo could not be restored.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end">
      <button
        type="button"
        disabled={pending}
        onClick={reset}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#bfd4c7] bg-white px-4 py-2 text-sm font-extrabold text-[var(--brand)] transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-wait disabled:opacity-60"
      >
        <RotateCcw aria-hidden="true" size={17} />
        {pending ? "Restoring demo…" : "Reset demo household"}
      </button>
      <p aria-live="polite" className={`max-w-xs text-xs font-semibold ${error ? "text-[var(--rose-ink)]" : "text-[var(--muted)]"}`}>
        {error ?? message}
      </p>
    </div>
  );
}
