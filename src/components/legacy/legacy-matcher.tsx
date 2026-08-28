"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

export function LegacyMatcher({ memberId }: { memberId: string }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function processEvidence(source: "demo" | "upload") {
    if (processing) return;
    if (source === "upload" && !file) {
      setError("Choose a synthetic PNG, JPEG, or WebP image first.");
      inputRef.current?.focus();
      return;
    }
    setProcessing(true);
    setError(null);
    const formData = new FormData();
    formData.set("memberId", memberId);
    formData.set("source", source);
    if (file) formData.set("image", file);

    try {
      const response = await fetch("/api/legacy-match/extract", { method: "POST", body: formData });
      const result = (await response.json()) as { redirectUrl?: string; error?: string };
      if (!response.ok || !result.redirectUrl) throw new Error(result.error ?? "The image could not be processed.");
      router.push(result.redirectUrl);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The image could not be processed.");
      setProcessing(false);
    }
  }

  return (
    <section aria-labelledby="legacy-matcher-heading" className="mt-8 border-t border-[var(--line)] pt-8">
      <div className="rounded-2xl border border-[#efcf82] bg-[var(--amber)] p-4 text-[var(--amber-ink)]">
        <p className="font-black">Demo files only</p>
        <p className="mt-1 text-sm font-semibold leading-6">
          Do not upload real voter IDs, Aadhaar, notices, electoral rolls, or personal documents.
        </p>
      </div>

      <h2 id="legacy-matcher-heading" className="mt-7 text-2xl font-black tracking-[-0.035em]">
        Choose a demo record
      </h2>
      <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
        AI interprets the image. VoteReady&apos;s fixed rules compare the extracted clues. You decide whether any candidate is correct.
      </p>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <article className="overflow-hidden rounded-2xl border-2 border-[var(--brand)] bg-white">
          <Image
            src="/demo/legacy-roll-telugu.png"
            width={1536}
            height={1024}
            loading="eager"
            alt="Synthetic Telugu electoral-roll fragment marked as a non-official demo"
            className="aspect-[3/2] w-full object-cover"
          />
          <div className="p-5">
            <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--brand)]">Recommended demo</p>
            <h3 className="mt-2 text-xl font-black">Bundled Telugu record</h3>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">A noisy, clearly labeled fictional roll fragment with several nearby Telugu entries.</p>
            <button
              type="button"
              disabled={processing}
              onClick={() => processEvidence("demo")}
              className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {processing ? "Reading image…" : "Use demo Telugu record"}
            </button>
          </div>
        </article>

        <article className="rounded-2xl border border-[var(--line)] bg-white p-5">
          <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--muted)]">Alternative</p>
          <h3 className="mt-2 text-xl font-black">Upload another demo image</h3>
          <label htmlFor="legacy-image" className="mt-5 block text-sm font-extrabold">Demo image file</label>
          <input
            ref={inputRef}
            id="legacy-image"
            name="legacy-image"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            aria-describedby="legacy-image-help"
            disabled={processing}
            onChange={(event) => {
              setFile(event.target.files?.[0] ?? null);
              setError(null);
            }}
            className="mt-2 block min-h-12 w-full rounded-xl border border-[var(--line)] bg-[#f8faf7] p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--mint)] file:px-3 file:py-2 file:font-extrabold file:text-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]"
          />
          <p id="legacy-image-help" className="mt-2 text-xs leading-5 text-[var(--muted)]">PNG, JPEG, or WebP. Maximum 5 MB. Synthetic files only; the image is discarded after extraction.</p>
          <button
            type="button"
            disabled={processing}
            onClick={() => processEvidence("upload")}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-xl border-2 border-[var(--brand)] px-5 py-3 text-sm font-extrabold text-[var(--brand)] transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {processing ? "Reading image…" : "Process demo upload"}
          </button>
        </article>
      </div>

      {processing && (
        <div role="status" aria-live="polite" className="mt-5 rounded-2xl bg-[var(--blue)] p-5 text-[var(--blue-ink)]">
          <p className="font-black">Reading the image…</p>
          <p className="mt-1 text-sm leading-6">Extracting visible clues and bounded spelling variants. Deterministic record comparison follows after validation.</p>
          <div aria-hidden="true" className="mt-4 h-2 overflow-hidden rounded-full bg-white/80">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[var(--blue-ink)]" />
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="mt-5 rounded-2xl border border-[#edb3a6] bg-[var(--rose)] p-4 text-sm font-bold leading-6 text-[var(--rose-ink)]">
          {error} Try another synthetic image or use the bundled demo record.
        </div>
      )}
    </section>
  );
}
