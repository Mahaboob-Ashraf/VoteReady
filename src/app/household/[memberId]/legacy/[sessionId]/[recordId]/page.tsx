import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { ConfirmLegacyCandidate } from "@/components/legacy/confirm-legacy-candidate";
import { SiteHeader } from "@/components/layout/site-header";
import { getLegacySessionMatches } from "@/server/services/legacy-match-service";
import { ArrowLeft, CheckCircle2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

export default async function LegacyCandidateDetailPage({
  params,
}: {
  params: Promise<{ memberId: string; sessionId: string; recordId: string }>;
}) {
  await connection();
  const { memberId, sessionId, recordId } = await params;
  const result = await getLegacySessionMatches(memberId, sessionId);
  const match = result?.matches.find(({ record }) => record.id === recordId);
  if (!result || !match) notFound();
  const evidence = result.extraction.evidence;
  const rows = [
    ["Name", evidence.nativeName ?? evidence.englishNameVisible ?? "Could not read", match.record.displayNameEnglish],
    ["Relative", evidence.relativeNameEnglishVisible ?? evidence.relativeNameNative ?? "Could not read", match.record.relativeNameEnglish ?? "Not listed"],
    ["Age", evidence.age === null ? "Could not read" : String(evidence.age), match.record.ageAtRoll === null ? "Not listed" : String(match.record.ageAtRoll)],
    ["Locality", evidence.locality ?? "Could not read", match.record.locality],
    ["House number", evidence.houseNumber ?? "Could not read", match.record.houseNumber ?? "Not listed"],
  ];

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader />
      <div className="page-shell max-w-5xl py-6 sm:py-10">
        <Link href={`/household/${memberId}/legacy/${sessionId}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-extrabold text-[var(--brand)] hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]">
          <ArrowLeft aria-hidden="true" size={18} /> Other matches
        </Link>
        <header className="mt-4">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Candidate evidence review</p>
          <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-5xl">{match.record.displayNameEnglish}</h1>
          {match.record.displayNameNative && <p lang="te" className="mt-2 text-xl font-bold">{match.record.displayNameNative}</p>}
          <div className="mt-5 inline-flex items-baseline gap-2 rounded-xl bg-[var(--mint)] px-4 py-3 text-[var(--brand-dark)]">
            <span className="text-3xl font-black">{match.score}/100</span><span className="text-sm font-extrabold">record similarity</span>
          </div>
        </header>

        <section aria-labelledby="comparison-heading" className="mt-8 overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
          <div className="p-5 sm:p-6"><h2 id="comparison-heading" className="text-2xl font-black">Evidence side by side</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">Original values remain visible; normalization is used only for deterministic comparison.</p></div>
          <dl className="space-y-3 border-t border-[var(--line)] p-4 sm:hidden">
            {rows.map(([label, imageValue, recordValue]) => (
              <div key={label} className="rounded-xl bg-[#f7faf8] p-4">
                <dt className="text-xs font-black uppercase tracking-wide text-[var(--brand)]">{label}</dt>
                <dd className="mt-3 text-sm"><span className="block text-xs font-bold text-[var(--muted)]">Evidence from image</span><span lang={label === "Name" && evidence.nativeName ? "te" : undefined} className="mt-1 block font-semibold">{imageValue}</span></dd>
                <dd className="mt-3 text-sm"><span className="block text-xs font-bold text-[var(--muted)]">Historical record</span><span className="mt-1 block font-semibold">{recordValue}</span></dd>
              </div>
            ))}
          </dl>
          <div className="hidden overflow-x-auto sm:block">
            <table className="w-full min-w-[560px] border-collapse text-left text-base">
              <thead className="bg-[#f5f8f6]"><tr><th className="p-4 font-black">Clue</th><th className="p-4 font-black">Evidence from image</th><th className="p-4 font-black">Historical record</th></tr></thead>
              <tbody>{rows.map(([label, imageValue, recordValue]) => <tr key={label} className="border-t border-[var(--line)]"><th scope="row" className="p-4 font-black">{label}</th><td className="p-4 font-semibold" lang={label === "Name" && evidence.nativeName ? "te" : undefined}>{imageValue}</td><td className="p-4 font-semibold">{recordValue}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <section aria-labelledby="signals-heading" className="rounded-2xl border border-[#cfe1d7] bg-[var(--mint)] p-5">
            <h2 id="signals-heading" className="text-xl font-black">Strong signals</h2>
            <ul className="mt-4 space-y-3">{match.explanation.strongSignals.length ? match.explanation.strongSignals.map((signal) => <li key={signal} className="flex gap-2 text-sm font-semibold leading-6"><CheckCircle2 aria-hidden="true" className="mt-1 shrink-0 text-[var(--brand)]" size={17} />{signal}</li>) : <li className="text-sm">No strong signals were found.</li>}</ul>
          </section>
          <section aria-labelledby="differences-heading" className="rounded-2xl border border-[#efcf82] bg-[var(--amber)] p-5 text-[var(--amber-ink)]">
            <h2 id="differences-heading" className="text-xl font-black">Differences to review</h2>
            <ul className="mt-4 space-y-3">{match.explanation.differences.length ? match.explanation.differences.map((difference) => <li key={difference} className="flex gap-2 text-sm font-semibold leading-6"><TriangleAlert aria-hidden="true" className="mt-1 shrink-0" size={17} />{difference}</li>) : <li className="text-sm font-semibold">No material differences were detected in the available clues.</li>}</ul>
          </section>
        </div>

        <ConfirmLegacyCandidate memberId={memberId} sessionId={sessionId} recordId={recordId} />
        <div className="mt-8"><DemoDisclosure compact /></div>
      </div>
    </main>
  );
}
