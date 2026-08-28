"use client";

import { AlertTriangle, RotateCw } from "lucide-react";
import Link from "next/link";

export default function HouseholdError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <main className="grid min-h-[80vh] place-items-center bg-[#f8faf7] px-4 py-12">
      <div className="max-w-lg rounded-[22px] border border-[var(--line)] bg-white p-6 text-center shadow-[0_16px_45px_rgba(22,53,47,0.07)] sm:p-8">
        <span className="mx-auto grid size-13 place-items-center rounded-2xl bg-[var(--amber)] text-[var(--amber-ink)]">
          <AlertTriangle aria-hidden="true" size={25} />
        </span>
        <h1 className="mt-5 text-2xl font-black tracking-[-0.035em]">We couldn&apos;t load this household</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          VoteReady could not retrieve the synthetic household safely. No status assumptions were made.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button onClick={() => retry()} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]">
            <RotateCw aria-hidden="true" size={17} />
            Try again
          </button>
          <Link href="/" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--line)] px-5 py-3 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-[var(--brand)]">
            Go to VoteReady home
          </Link>
        </div>
      </div>
    </main>
  );
}
