"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { citizenDemoLabel } from "@/lib/utils/citizen-demo-label";

interface HearingRescueView {
  member: { id: string; displayName: string };
  sourceNotice: {
    syntheticNoticeReference: string | null;
    hearingDate: string | null;
    hearingTime: string | null;
    hearingVenue: string | null;
    reason: string | null;
  };
  effectiveNotice: {
    syntheticNoticeReference: string | null;
    hearingDate: string | null;
    hearingTime: string | null;
    hearingVenue: string | null;
    reason: string | null;
  };
  extraction: {
    noticeReference: string | null;
    electorName: string | null;
    hearingDate: string | null;
    hearingTime: string | null;
    hearingVenue: string | null;
    reasonText: string | null;
    requestedEvidenceText: string[];
    constituencyText: string | null;
    partText: string | null;
    issuingAuthorityText: string | null;
    otherVisibleText: string[];
  } | null;
  extractionMethod: "GEMINI" | "DEMO_FALLBACK" | null;
  clarification: {
    reasonCategory: string;
    reasonText: string;
    hearingTime: string | null;
    hearingVenue: string | null;
    source: "MOCK_SIR_PROVIDER";
    citizenExplanation: string;
  } | null;
  preparationItems: Array<{
    id: string;
    title: string;
    description: string;
    status: "NOT_READY" | "READY";
    source: "MOCK_SIR_PROVIDER";
  }>;
  readiness: {
    state: "DETAILS_INCOMPLETE" | "CLARIFICATION_REQUIRED" | "PREPARATION_REQUIRED" | "READY_FOR_HEARING";
    readyCount: number;
    totalCount: number;
    citizenLabel: string;
    explanation: string;
  };
}

function displayDate(value: string | null) {
  if (!value) return "Not supplied";
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" }).format(date);
}

export function HearingRescuePanel({ view }: { view: HearingRescueView }) {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [pendingRequest, setPendingRequest] = useState<{ key: string; viewVersion: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const viewVersion = `${Boolean(view.extraction)}:${Boolean(view.clarification)}:${view.readiness.readyCount}:${view.readiness.state}`;
  const pending = pendingRequest?.viewVersion === viewVersion ? pendingRequest.key : null;

  async function readNotice(source: "demo" | "upload") {
    if (source === "upload" && !file) {
      setError("Choose a synthetic PNG, JPEG, or WebP notice first.");
      fileInput.current?.focus();
      return;
    }
    setPendingRequest({ key: "extract", viewVersion });
    setError(null);
    const formData = new FormData();
    formData.set("memberId", view.member.id);
    formData.set("source", source);
    if (file) formData.set("image", file);
    try {
      const response = await fetch("/api/hearing/extract", { method: "POST", body: formData });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The notice could not be read.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The notice could not be read.");
      setPendingRequest(null);
    }
  }

  async function postJson(endpoint: string, body: object, pendingKey: string) {
    setPendingRequest({ key: pendingKey, viewVersion });
    setError(null);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The demo update could not be completed.");
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The demo update could not be completed.");
      setPendingRequest(null);
    }
  }

  const missing = [
    !view.extraction?.reasonText && "Notice reason",
    !view.extraction?.hearingTime && "Hearing time",
    !view.extraction?.hearingVenue && "Hearing venue",
    !view.extraction?.requestedEvidenceText.length && "Requested evidence",
  ].filter((value): value is string => Boolean(value));
  const progress = [
    { label: "1. Read notice", complete: Boolean(view.extraction), current: !view.extraction },
    { label: "2. Clarify details", complete: Boolean(view.clarification), current: Boolean(view.extraction) && !view.clarification },
    { label: "3. Prepare", complete: view.readiness.state === "READY_FOR_HEARING", current: Boolean(view.clarification) && view.readiness.state !== "READY_FOR_HEARING" },
  ];

  return (
    <section aria-labelledby="hearing-rescue-heading" className="mt-8 border-t border-[var(--line)] pt-8">
      <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Notice rescue</p>
      <h2 id="hearing-rescue-heading" className="mt-2 text-3xl font-black tracking-[-0.04em]">Your SIR hearing</h2>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">Known facts keep their source. Missing information stays unknown until the simulated official clarification supplies it.</p>

      <ol aria-label="Hearing preparation progress" className="mt-6 grid gap-2 sm:grid-cols-3">
        {progress.map((step) => (
          <li key={step.label} className={`rounded-xl border px-4 py-3 text-sm font-extrabold ${step.complete ? "border-[#b9d8c6] bg-[var(--mint)] text-[var(--brand-dark)]" : step.current ? "border-[var(--brand)] bg-white text-[var(--brand)]" : "border-[var(--line)] bg-white text-[var(--muted)]"}`}>
            {step.label} · {step.complete ? "Complete" : step.current ? "Current" : "Later"}
          </li>
        ))}
      </ol>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl bg-[var(--mint)] p-5"><p className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand)]">Source-confirmed date</p><p className="mt-2 text-xl font-black">{displayDate(view.sourceNotice.hearingDate)}</p></div>
        <div className="rounded-2xl border border-[var(--line)] bg-white p-5"><p className="text-xs font-extrabold uppercase tracking-wide text-[var(--muted)]">Notice reference</p><p className="mt-2 break-words text-base font-black">{view.sourceNotice.syntheticNoticeReference ?? "Not supplied"}</p></div>
        <div className={`rounded-2xl p-5 ${view.readiness.state === "READY_FOR_HEARING" ? "bg-[var(--mint)] text-[var(--brand-dark)]" : "bg-[var(--amber)] text-[var(--amber-ink)]"}`}><p className="text-xs font-extrabold uppercase tracking-wide">VoteReady-derived status</p><p className="mt-2 text-xl font-black">{view.readiness.citizenLabel}</p></div>
      </div>

      {!view.extraction && (
        <div className="mt-8">
          <div className="rounded-2xl border border-[#efcf82] bg-[var(--amber)] p-4 text-[var(--amber-ink)]"><p className="font-black">Demo mode only</p><p className="mt-1 text-sm font-semibold leading-6">Do not upload real voter notices, IDs, or personal documents. Image bytes are discarded after extraction.</p></div>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <article className="overflow-hidden rounded-2xl border-2 border-[var(--brand)] bg-white">
              <Image src="/demo/sir-notice-incomplete.png" width={1024} height={1536} loading="eager" alt="Synthetic demo notice with reason, time, venue, and evidence marked not supplied" className="aspect-[2/3] max-h-[560px] w-full object-cover object-top" />
              <div className="p-5"><h3 className="text-xl font-black">Incomplete demo notice</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Use the bundled fixture to see how missing fields stay unknown.</p><button type="button" disabled={pending !== null} onClick={() => readNotice("demo")} className="mt-4 min-h-12 w-full rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-wait disabled:opacity-60">{pending === "extract" ? "Reading notice…" : "Use demo notice"}</button></div>
            </article>
            <article className="rounded-2xl border border-[var(--line)] bg-white p-5"><h3 className="text-xl font-black">Upload synthetic notice image</h3><label htmlFor="notice-image" className="mt-5 block text-sm font-extrabold">Synthetic notice file</label><input ref={fileInput} id="notice-image" type="file" accept="image/png,image/jpeg,image/webp" aria-describedby="notice-image-help" disabled={pending !== null} onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="mt-2 block min-h-12 w-full rounded-xl border border-[var(--line)] bg-[#f8faf7] p-3 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--mint)] file:px-3 file:py-2 file:font-extrabold" /><p id="notice-image-help" className="mt-2 text-xs text-[var(--muted)]">PNG, JPEG, or WebP · maximum 5 MB. Synthetic files only.</p><button type="button" disabled={pending !== null} onClick={() => readNotice("upload")} className="mt-5 min-h-12 w-full rounded-xl border-2 border-[var(--brand)] px-5 py-3 text-sm font-extrabold text-[var(--brand)] hover:bg-[var(--mint)] disabled:cursor-wait disabled:opacity-60">{pending === "extract" ? "Reading notice…" : "Process synthetic upload"}</button></article>
          </div>
        </div>
      )}

      {pending === "extract" && <div role="status" aria-live="polite" className="mt-5 rounded-2xl bg-[var(--blue)] p-5 text-[var(--blue-ink)]"><p className="font-black">Reading visible notice facts…</p><p className="mt-1 text-sm">Checking the reference, date, and which fields are visibly absent. No missing details will be inferred.</p></div>}

      {view.extraction && (
        <>
          <section aria-labelledby="notice-contains-heading" className="mt-8 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-2 sm:flex-row"><h3 id="notice-contains-heading" className="text-2xl font-black">What the notice contains</h3><p className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand)]">Source: synthetic image</p></div>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2"><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Elector</dt><dd className="mt-1 font-black">{view.extraction.electorName ?? "Not visible"}</dd></div><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Reference</dt><dd className="mt-1 font-black">{view.extraction.noticeReference ?? "Not visible"}</dd></div><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Hearing date</dt><dd className="mt-1 font-black">{view.extraction.hearingDate ?? "Not visible"}</dd></div><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Constituency / part</dt><dd className="mt-1 font-black">{[view.extraction.constituencyText, view.extraction.partText].filter(Boolean).join(" · ") || "Not visible"}</dd></div></dl>
          </section>

          {missing.length > 0 && !view.clarification && (
            <section aria-labelledby="missing-heading" className="mt-5 rounded-2xl border-2 border-[#e6b85a] bg-[var(--amber)] p-5 text-[var(--amber-ink)]">
              <h3 id="missing-heading" className="text-2xl font-black">What is missing</h3>
              <p className="mt-3 text-base font-black">The source did not provide a reason for this notice.</p>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">{missing.map((field) => <li key={field} className="rounded-xl bg-white/60 px-4 py-3 text-sm font-extrabold">? {field} unavailable</li>)}</ul>
              <p className="mt-4 text-sm font-semibold leading-6">Before preparing documents, confirm the reason and hearing details with the assigned election official.</p>
            </section>
          )}

          {!view.clarification && (
            <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_0.9fr]">
              <section aria-labelledby="ask-heading" className="rounded-2xl border border-[var(--line)] bg-white p-5"><h3 id="ask-heading" className="text-xl font-black">Ask these before the hearing</h3><ul className="mt-4 list-disc space-y-2 pl-5 text-sm font-semibold leading-6"><li>What is the exact reason for my notice?</li><li>What time should I appear?</li><li>Where is the hearing?</li><li>Which original documents or evidence should I bring?</li><li>Is anything else required before the hearing?</li></ul><div className="mt-5 rounded-xl bg-[#f5f8f6] p-4 text-sm leading-6"><strong>Suggested script:</strong> “I received notice {view.sourceNotice.syntheticNoticeReference}. The hearing date is shown, but the reason, time, venue, and evidence are missing. Please confirm those details.”</div></section>
              <section className="rounded-2xl bg-[var(--brand-dark)] p-5 text-white"><p className="text-xs font-extrabold uppercase tracking-wide text-[#a9dfca]">Simulated official response</p><h3 className="mt-2 text-2xl font-black">Get missing hearing details</h3><p className="mt-3 text-sm leading-6 text-[#d9ebe4]">This is a simulated response for the demo. No government system is contacted.</p><button type="button" disabled={pending !== null} onClick={() => postJson("/api/hearing/clarify", { memberId: view.member.id }, "clarify")} className="mt-5 min-h-12 w-full rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[var(--brand-dark)] hover:bg-[#eef8f3] disabled:opacity-60">{pending === "clarify" ? "Receiving demo clarification…" : "Get demo clarification"}</button></section>
            </div>
          )}
        </>
      )}

      {view.clarification && (
        <>
          <section aria-labelledby="why-heading" className="mt-8 rounded-2xl bg-[var(--blue)] p-5 text-[var(--blue-ink)] sm:p-6"><p className="text-xs font-extrabold uppercase tracking-wide">Simulated official clarification</p><h3 id="why-heading" className="mt-2 text-2xl font-black">Why did I receive this notice?</h3><p className="mt-4 font-black">{view.clarification.reasonText}</p><p className="mt-2 text-sm leading-6">{view.clarification.citizenExplanation}</p></section>
          <section aria-labelledby="details-heading" className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-5"><h3 id="details-heading" className="text-xl font-black">Clarified hearing details</h3><dl className="mt-4 grid gap-4 sm:grid-cols-3"><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Date · source notice</dt><dd className="mt-1 font-black">{displayDate(view.effectiveNotice.hearingDate)}</dd></div><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Time · demo clarification</dt><dd className="mt-1 font-black">{view.effectiveNotice.hearingTime ?? "Unknown"}</dd></div><div><dt className="text-xs font-bold uppercase text-[var(--muted)]">Venue · demo clarification</dt><dd className="mt-1 font-black">{view.effectiveNotice.hearingVenue ? citizenDemoLabel(view.effectiveNotice.hearingVenue) : "Unknown"}</dd></div></dl></section>
          <section aria-labelledby="checklist-heading" className="mt-6"><div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end"><div><p className="text-xs font-extrabold uppercase tracking-wide text-[var(--brand)]">Requested in the demo clarification</p><h3 id="checklist-heading" className="mt-1 text-2xl font-black">Prepare for your hearing</h3></div><p className="font-black text-[var(--brand)]">{view.readiness.readyCount} of {view.readiness.totalCount} ready</p></div><ul className="mt-4 space-y-3">{view.preparationItems.map((item) => <li key={item.id} className="flex flex-col gap-4 rounded-2xl border border-[var(--line)] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-black">{item.title}</p><p className="mt-1 text-sm leading-6 text-[var(--muted)]">{item.description.replace(/mock hearing/gi, "demo hearing")}</p><p className="mt-2 text-xs font-bold uppercase tracking-wide text-[var(--brand)]">Source: demo clarification</p></div><button type="button" disabled={pending !== null} onClick={() => postJson("/api/hearing/preparation", { memberId: view.member.id, itemId: item.id, status: item.status === "READY" ? "NOT_READY" : "READY" }, item.id)} className={`min-h-11 shrink-0 rounded-xl px-4 py-2 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-[var(--brand)] disabled:opacity-60 ${item.status === "READY" ? "bg-[var(--mint)] text-[var(--brand-dark)]" : "border-2 border-[var(--brand)] text-[var(--brand)]"}`}>{pending === item.id ? "Updating…" : item.status === "READY" ? "Ready ✓" : "Mark ready"}</button></li>)}</ul></section>
        </>
      )}

      {view.readiness.state === "READY_FOR_HEARING" && <div role="status" className="mt-6 rounded-2xl border-2 border-[var(--brand)] bg-[var(--mint)] p-6 text-[var(--brand-dark)]"><p className="text-xs font-extrabold uppercase tracking-wide">VoteReady preparation status</p><h3 className="mt-2 text-3xl font-black">Ready for hearing</h3><p className="mt-2 text-sm font-semibold leading-6">All demo preparation items are marked ready. This does not determine voter eligibility or official acceptance.</p></div>}

      {(view.extraction || view.clarification) && <div className="mt-7 border-t border-[var(--line)] pt-5"><button type="button" disabled={pending !== null} onClick={() => postJson("/api/hearing/reset", { memberId: view.member.id }, "reset")} className="min-h-11 rounded-xl border border-[var(--line)] px-4 py-2 text-sm font-extrabold hover:bg-[var(--mint)] disabled:opacity-60">{pending === "reset" ? "Resetting…" : "Reset hearing demo"}</button></div>}
      {error && <p role="alert" className="mt-5 rounded-xl bg-[var(--rose)] p-4 text-sm font-bold leading-6 text-[var(--rose-ink)]">{error}</p>}
    </section>
  );
}
