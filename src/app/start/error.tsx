"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function StartError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#f8faf7] px-4 py-12">
      <section className="w-full max-w-lg rounded-[24px] border border-[var(--line)] bg-white p-7 text-center sm:p-9">
        <h1 className="text-3xl font-black tracking-[-0.04em]">The demo household is unavailable</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          We couldn&apos;t load the synthetic household. No voter information was changed. Please try
          again when the connection is available.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="min-h-12 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--line)] px-5 py-3 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
          >
            Return home
          </Link>
        </div>
      </section>
    </main>
  );
}
