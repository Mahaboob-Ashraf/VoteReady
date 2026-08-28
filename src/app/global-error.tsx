"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-[#f8faf7] px-4 py-12 text-[#16352f]">
        <main className="w-full max-w-lg rounded-3xl border border-[#dfe9e3] bg-white p-7 text-center shadow-[0_18px_55px_rgba(22,53,47,0.08)]">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#146c5a]">VoteReady</p>
          <h1 className="mt-3 text-3xl font-black tracking-[-0.04em]">Something went wrong safely</h1>
          <p className="mt-3 text-sm leading-6 text-[#5f746f]">
            No voter status was inferred and no government action was taken. Try loading the synthetic demo again.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="mt-6 min-h-12 rounded-xl bg-[#146c5a] px-5 py-3 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#146c5a]"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
