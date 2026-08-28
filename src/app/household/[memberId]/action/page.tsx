import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { SiteHeader } from "@/components/layout/site-header";
import { LegacyMatcher } from "@/components/legacy/legacy-matcher";
import { ResetLegacyDemo } from "@/components/legacy/reset-legacy-demo";
import { HearingRescuePanel } from "@/components/hearing/hearing-rescue-panel";
import { formatCitizenDate } from "@/lib/utils/format-date";
import { getDemoMemberJourney } from "@/server/services/get-demo-household";
import { getHearingRescueView } from "@/server/services/hearing-rescue-service";
import { ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Info } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

export default async function MemberActionPage({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  await connection();
  const { memberId } = await params;
  const view = await getDemoMemberJourney(memberId);
  if (!view) notFound();
  const hearingView = view.assessment.state === "HEARING_SCHEDULED"
    ? await getHearingRescueView(memberId)
    : null;
  const action = view.journey.primaryAction;

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader />
      <div className="page-shell max-w-6xl py-6 sm:py-10">
        <Link
          href={`/household/${view.member.id}`}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-extrabold text-[var(--brand)] transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Back to {view.member.displayName}
        </Link>

        <article className="mt-4 rounded-[24px] border border-[var(--line)] bg-white p-5 shadow-[0_16px_45px_rgba(22,53,47,0.06)] sm:p-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Action for {view.member.displayName}</p>
          <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-5xl">{action.title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">{action.rationale}</p>

          {action.deadline && (
            <div className="mt-6 flex items-center gap-3 rounded-xl bg-[var(--rose)] p-4 text-[var(--rose-ink)]">
              <CalendarDays className="shrink-0" aria-hidden="true" size={21} />
              <p className="text-sm font-extrabold">Known hearing date: {formatCitizenDate(action.deadline)}</p>
            </div>
          )}

          <section aria-labelledby="preparation-heading" className="mt-7">
            <h2 id="preparation-heading" className="text-2xl font-black tracking-[-0.035em]">Prepare for this step</h2>
            <ol className="mt-4 grid gap-3 md:grid-cols-3">
              {action.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 rounded-xl border border-[var(--line)] p-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--mint)] text-sm font-black text-[var(--brand)]">{index + 1}</span>
                  <p className="pt-1 text-sm font-semibold leading-6">{step}</p>
                </li>
              ))}
            </ol>
          </section>

          {action.prototypeNote && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#d3dcf2] bg-[var(--blue)] p-4 text-[var(--blue-ink)]">
              <Info className="mt-0.5 shrink-0" aria-hidden="true" size={19} />
              <p className="text-sm font-extrabold leading-6">{action.prototypeNote}</p>
            </div>
          )}

          <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#f5f8f6] p-4 text-[var(--muted)]">
            <CheckCircle2 className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden="true" size={19} />
            <p className="text-sm leading-6">
              <strong className="text-[var(--ink)]">VoteReady still does not know:</strong> {action.unknown}
            </p>
          </div>

          {view.assessment.state === "LEGACY_MAPPING_REQUIRED" && (
            <LegacyMatcher memberId={view.member.id} />
          )}

          {view.assessment.state === "LEGACY_MAPPING_IN_PROGRESS" && view.confirmedLegacyRecord && (
            <section aria-labelledby="confirmed-record-heading" className="mt-8 rounded-2xl border-2 border-[var(--brand)] bg-[var(--mint)] p-5">
              <p className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--brand)]">Confirmed in VoteReady</p>
              <h2 id="confirmed-record-heading" className="mt-2 text-2xl font-black">{view.confirmedLegacyRecord.displayNameEnglish}</h2>
              <p className="mt-2 text-sm font-bold text-[var(--muted)]">Synthetic reference: {view.confirmedLegacyRecord.syntheticLegacyId}</p>
              <p className="mt-3 text-sm leading-6">This is a citizen-confirmed possible record, ready for official verification. It is not a government mapping result.</p>
              <ResetLegacyDemo memberId={view.member.id} />
            </section>
          )}

          {hearingView && <HearingRescuePanel view={hearingView} />}

          <div className="mt-8 flex flex-col gap-3 border-t border-[var(--line)] pt-6 sm:flex-row">
            <Link
              href={`/household/${view.member.id}`}
              className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
            >
              Review {view.member.displayName}&apos;s status
            </Link>
            <Link
              href="/household"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--line)] px-5 py-3 text-sm font-extrabold transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]"
            >
              Return to household
              <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
        </article>

        <div className="mt-6">
          <DemoDisclosure compact />
        </div>
      </div>
    </main>
  );
}
