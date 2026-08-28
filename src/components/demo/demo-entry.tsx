"use client";

import { RotateCw, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export function DemoEntry() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function initialize() {
      try {
        const response = await fetch("/api/demo/reset?restart=1", { method: "POST" });
        const result = (await response.json()) as { redirectUrl?: string; error?: string };
        if (!response.ok || !result.redirectUrl) {
          throw new Error(result.error ?? "The demo could not be prepared.");
        }
        router.replace(result.redirectUrl);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "The demo could not be prepared.");
      }
    }

    void initialize();
  }, [attempt, router]);

  function retry() {
    started.current = false;
    setError(null);
    setAttempt((value) => value + 1);
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#f8faf7] px-4 py-12">
      <section
        aria-labelledby="demo-entry-heading"
        aria-busy={!error}
        className="w-full max-w-lg rounded-[24px] border border-[var(--line)] bg-white p-6 text-center shadow-[0_18px_55px_rgba(22,53,47,0.08)] sm:p-9"
      >
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--mint)] text-[var(--brand)]">
          <ShieldCheck aria-hidden="true" size={27} />
        </span>
        <h1 id="demo-entry-heading" className="mt-5 text-3xl font-black tracking-[-0.04em]">
          Preparing your demo account
        </h1>
        {!error ? (
          <div role="status" aria-live="polite">
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Restoring the synthetic account and household to their reviewer-ready starting point.
            </p>
            <div aria-hidden="true" className="mx-auto mt-6 h-2 max-w-xs overflow-hidden rounded-full bg-[var(--mint)]">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--brand)]" />
            </div>
          </div>
        ) : (
          <div role="alert">
            <p className="mt-3 text-sm font-semibold leading-6 text-[var(--rose-ink)]">{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
            >
              <RotateCw aria-hidden="true" size={17} />
              Try again
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
