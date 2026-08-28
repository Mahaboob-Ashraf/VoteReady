import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { SiteHeader } from "@/components/layout/site-header";
import { getDemoMemberJourney } from "@/server/services/get-demo-household";
import { getLegacySessionMatches } from "@/server/services/legacy-match-service";
import { ArrowLeft, ArrowRight, CheckCircle2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

function candidateLabel(score: number) {
  if (score >= 65) return "Possible match";
  return "Review carefully";
}

export default async function LegacyCandidateResultsPage({
  params,
}: {
  params: Promise<{ memberId: string; sessionId: string }>;
}) {
  await connection();
  const { memberId, sessionId } = await params;
  const [memberView, result] = await Promise.all([
    getDemoMemberJourney(memberId),
    getLegacySessionMatches(memberId, sessionId),
  ]);
  if (!memberView || !result) notFound();
  const topMatches = result.matches.slice(0, 3);

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader />
      <div className="page-shell max-w-5xl py-6 sm:py-10">
        <Link href={`/household/${memberId}/action`} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-extrabold text-[var(--brand)] hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]">
          <ArrowLeft aria-hidden="true" size={18} /> Back to evidence
        </Link>
        <header className="mt-4 max-w-3xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Deterministic comparison</p>
          <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-5xl">Possible historical records</h1>
          <p className="mt-4 text-base leading-7 text-[var(--muted)]">
            {result.session.extractionMethod === "GEMINI"
              ? "Gemini interpreted the synthetic image. "
              : "Known facts for the bundled synthetic demo were used. "}
            VoteReady&apos;s fixed scoring rules ranked these fictional records; no candidate is linked until you review and confirm it.
          </p>
        </header>

        {result.session.extractionMethod === "DEMO_FALLBACK" && (
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#efcf82] bg-[var(--amber)] p-4 text-[var(--amber-ink)]">
            <TriangleAlert className="mt-0.5 shrink-0" aria-hidden="true" size={19} />
            <p className="text-sm font-bold leading-6"><strong>Demo fallback used.</strong> Live image interpretation was unavailable or intentionally disabled for automated testing, so known facts for the bundled synthetic fixture were used. The ranking below is still deterministic.</p>
          </div>
        )}

        <section aria-labelledby="extracted-heading" className="mt-7 rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
          <h2 id="extracted-heading" className="text-xl font-black">Clues read from the image</h2>
          <div className="mt-4 grid items-center gap-3 rounded-xl bg-[#f5f8f6] p-4 sm:grid-cols-[1fr_auto_2fr] sm:p-5">
            <div><p className="text-xs font-extrabold uppercase tracking-wide text-[var(--muted)]">Telugu name</p><p lang={result.extraction.evidence.nativeName ? "te" : undefined} className="mt-2 text-xl font-black">{result.extraction.evidence.nativeName ?? result.extraction.evidence.englishNameVisible ?? "Could not read"}</p></div>
            <ArrowRight aria-hidden="true" className="hidden text-[var(--brand)] sm:block" size={22} />
            <div><p className="text-xs font-extrabold uppercase tracking-wide text-[var(--muted)]">Possible English spellings</p><div className="mt-2 flex flex-wrap gap-2">{result.extraction.transliterationVariants.map((variant) => <span key={variant} className="rounded-full border border-[#cfe1d7] bg-white px-3 py-1.5 text-sm font-bold">{variant}</span>)}</div></div>
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-3">
            <div><dt className="font-bold text-[var(--muted)]">Relative</dt><dd className="mt-1 font-black">{result.extraction.evidence.relativeNameEnglishVisible ?? result.extraction.evidence.relativeNameNative ?? "Could not read"}</dd></div>
            <div><dt className="font-bold text-[var(--muted)]">Age</dt><dd className="mt-1 font-black">{result.extraction.evidence.age ?? "Could not read"}</dd></div>
            <div><dt className="font-bold text-[var(--muted)]">Locality</dt><dd className="mt-1 font-black">{result.extraction.evidence.locality ?? "Could not read"}</dd></div>
          </dl>
        </section>

        <section aria-labelledby="matches-heading" className="mt-9">
          <h2 id="matches-heading" className="text-2xl font-black">Top {topMatches.length} candidates</h2>
          <div className="mt-5 grid gap-5 lg:grid-cols-3">
            {topMatches.map((match, index) => (
              <article key={match.record.id} className={`flex flex-col rounded-2xl bg-white p-5 shadow-[0_14px_36px_rgba(22,53,47,0.07)] ${index === 0 ? "border-2 border-[var(--brand)]" : "border border-[var(--line)]"}`}>
                {index === 0 && <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--brand)]">Highest similarity</p>}
                <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--muted)]">Candidate {index + 1} · {candidateLabel(match.score)}</p>
                <h3 className="mt-3 text-xl font-black">{match.record.displayNameEnglish}</h3>
                {match.record.displayNameNative && <p lang="te" className="mt-1 font-bold">{match.record.displayNameNative}</p>}
                <p className="mt-4 text-3xl font-black text-[var(--brand)]">{match.score}<span className="text-base">/100</span></p>
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Record similarity</p>
                <dl className="mt-4 space-y-2 text-sm">
                  <div><dt className="inline font-bold text-[var(--muted)]">Relative: </dt><dd className="inline font-semibold">{match.record.relativeNameEnglish ?? "Not listed"}</dd></div>
                  <div><dt className="inline font-bold text-[var(--muted)]">Age: </dt><dd className="inline font-semibold">{match.record.ageAtRoll ?? "Not listed"}</dd></div>
                  <div><dt className="inline font-bold text-[var(--muted)]">Locality: </dt><dd className="inline font-semibold">{match.record.locality}</dd></div>
                  <div><dt className="inline font-bold text-[var(--muted)]">Roll: </dt><dd className="inline font-semibold">{match.record.rollYear}</dd></div>
                </dl>
                <ul className="mt-4 space-y-2 text-sm leading-5">
                  {match.explanation.strongSignals.slice(0, 2).map((signal) => <li key={signal} className="flex gap-2"><CheckCircle2 aria-hidden="true" className="mt-0.5 shrink-0 text-[var(--brand)]" size={16} />{signal}</li>)}
                </ul>
                <Link href={`/household/${memberId}/legacy/${sessionId}/${match.record.id}`} aria-label={`Review match for ${match.record.displayNameEnglish}`} className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-4 py-3 text-sm font-extrabold text-white hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] lg:mt-auto">
                  Review match <ArrowRight aria-hidden="true" size={17} />
                </Link>
              </article>
            ))}
          </div>
        </section>
        <div className="mt-8"><DemoDisclosure compact /></div>
      </div>
    </main>
  );
}
