"use client";

import { PrimaryLink } from "@/components/ui/primary-link";
import type { HouseholdCheckResult } from "@/lib/sir/household-check-result";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  FileClock,
  FileText,
  LoaderCircle,
  MapPinned,
  RefreshCw,
  UsersRound,
} from "lucide-react";
import { useState } from "react";

interface HouseholdSetup {
  household: { id: string; name: string };
  members: Array<{
    id: string;
    name: string;
    relationship: string;
    age: number;
    syntheticEpic: string;
  }>;
}

type JourneyStage = "prepare" | "household" | "checking" | "result";

const checkOperations = [
  "Checking current voter records",
  "Checking historical mapping status",
  "Checking notice status",
  "Checking polling-part and official assignments",
];

function ProgressSteps({ stage }: { stage: JourneyStage }) {
  const currentStep = stage === "prepare" ? 1 : stage === "household" ? 2 : 3;

  return (
    <ol aria-label="Household check progress" className="grid grid-cols-3 gap-2">
      {["Prepare", "Household", "Check"].map((label, index) => {
        const step = index + 1;
        const active = step <= currentStep;
        return (
          <li
            key={label}
            className={`rounded-xl border px-2 py-3 text-center text-xs font-extrabold sm:text-sm ${
              active
                ? "border-[#bcd8c8] bg-[var(--mint)] text-[var(--brand-dark)]"
                : "border-[var(--line)] bg-white text-[var(--muted)]"
            }`}
          >
            <span className="block text-[10px] uppercase tracking-[0.12em]">Step {step}</span>
            <span className="mt-1 block">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function SecondaryButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-extrabold transition hover:bg-[#f4f8f5] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
    >
      <ArrowLeft aria-hidden="true" size={17} />
      {children}
    </button>
  );
}

export function HouseholdSIRCheck({ setup }: { setup: HouseholdSetup }) {
  const [stage, setStage] = useState<JourneyStage>("prepare");
  const [result, setResult] = useState<HouseholdCheckResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function runCheck() {
    setError(null);
    setStage("checking");

    try {
      const response = await fetch("/api/demo/check", { method: "POST" });
      const payload = (await response.json()) as {
        result?: HouseholdCheckResult;
        error?: string;
      };
      if (!response.ok || !payload.result) {
        throw new Error(payload.error ?? "The household check could not be completed.");
      }
      setResult(payload.result);
      setStage("result");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The household check could not be completed. Please try again.",
      );
    }
  }

  return (
    <div className="page-shell py-8 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <ProgressSteps stage={stage} />

        {stage === "prepare" ? (
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-start">
            <section className="rounded-[24px] border border-[var(--line)] bg-white p-6 sm:p-8">
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">
                SIR, in simple terms
              </p>
              <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-5xl">
                Know where every voter in your household stands.
              </h1>
              <p className="mt-5 text-base leading-7 text-[var(--muted)] sm:text-lg">
                SIR is an electoral-roll revision process. During it, voters may need to verify
                their current record, connect an older family record, correct inconsistencies, or
                respond to a notice.
              </p>
              <div className="mt-5 rounded-2xl bg-[var(--mint)] p-5 text-sm font-semibold leading-6 text-[var(--brand-dark)]">
                VoteReady checks each person in your household and turns those separate steps into
                one clear action plan.
              </div>
            </section>

            <section
              aria-labelledby="before-start-heading"
              className="rounded-[24px] border border-[var(--line)] bg-white p-6 sm:p-8"
            >
              <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">
                What VoteReady needs to begin the check
              </p>
              <h2 id="before-start-heading" className="mt-3 text-2xl font-black tracking-[-0.035em]">
                Before you start
              </h2>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                For each voter, it helps to have:
              </p>
              <ul className="mt-4 space-y-3">
                {[
                  "Their voter-record or EPIC reference",
                  "Basic current voter details",
                  "Any clue about an older family electoral-roll entry, if relevant",
                  "Any notice or hearing information already received",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm font-semibold leading-6">
                    <CheckCircle2
                      aria-hidden="true"
                      className="mt-0.5 shrink-0 text-[var(--brand)]"
                      size={18}
                    />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-5 rounded-xl border border-[#efd39a] bg-[var(--amber)] p-4 text-sm font-bold leading-6 text-[var(--amber-ink)]">
                For this prototype, everything is already provided as synthetic demo data. Do not
                enter real voter information.
              </p>
              <button
                type="button"
                onClick={() => setStage("household")}
                className="mt-6 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-base font-extrabold text-white shadow-[0_8px_24px_rgba(20,108,90,0.2)] transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
              >
                Review selected household
                <UsersRound aria-hidden="true" size={19} />
              </button>
            </section>
          </div>
        ) : null}

        {stage === "household" ? (
          <section className="mt-6 rounded-[24px] border border-[var(--line)] bg-white p-6 sm:p-8">
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">
              Synthetic household
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-5xl">
              Confirm the {setup.household.name}
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
              We&apos;ll check each family member separately because people in the same household can
              have different voter statuses, polling parts, notices, and assigned election
              officials.
            </p>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              {setup.members.map((member) => (
                <article
                  key={member.id}
                  className="flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-[#fafcf9] p-4"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--mint)] text-[var(--brand)]">
                    <UsersRound aria-hidden="true" size={21} />
                  </span>
                  <div>
                    <h2 className="font-black">{member.name}</h2>
                    <p className="mt-2 text-xs font-extrabold text-[var(--brand)]">
                      Demo voter reference: {member.syntheticEpic}
                    </p>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      {member.relationship} · Age {member.age} · Demo data
                    </p>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
              <SecondaryButton onClick={() => setStage("prepare")}>Back to preparation</SecondaryButton>
              <button
                type="button"
                onClick={() => void runCheck()}
                className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-base font-extrabold text-white shadow-[0_8px_24px_rgba(20,108,90,0.2)] transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
              >
                Check this demo household
                <ClipboardCheck aria-hidden="true" size={19} />
              </button>
            </div>
          </section>
        ) : null}

        {stage === "checking" ? (
          <section
            aria-labelledby="checking-heading"
            aria-busy={!error}
            className="mt-6 rounded-[24px] border border-[var(--line)] bg-white p-6 sm:p-8"
          >
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">
              Simulated household check
            </p>
            <h1 id="checking-heading" className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-5xl">
              Checking each household member
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
              VoteReady is checking {setup.members.length === 4 ? "all four fictional voters" : `${setup.members.length} selected fictional ${setup.members.length === 1 ? "voter" : "voters"}`} separately. This check uses demo data
              and does not contact a government system.
            </p>
            <div role={error ? "alert" : "status"} aria-live="polite" className="mt-7">
              {error ? (
                <div className="rounded-2xl border border-[#efc3b8] bg-[var(--rose)] p-5">
                  <h2 className="flex items-center gap-2 font-black text-[var(--rose-ink)]">
                    <AlertTriangle aria-hidden="true" size={19} />
                    We couldn&apos;t finish the check
                  </h2>
                  <p className="mt-2 text-sm font-semibold leading-6 text-[var(--rose-ink)]">{error}</p>
                  <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => void runCheck()}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
                    >
                      <RefreshCw aria-hidden="true" size={17} />
                      Try the check again
                    </button>
                    <SecondaryButton onClick={() => setStage("household")}>
                      Back to household
                    </SecondaryButton>
                  </div>
                </div>
              ) : (
                <ul className="grid gap-3 sm:grid-cols-2">
                  {checkOperations.map((operation) => (
                    <li
                      key={operation}
                      className="flex min-h-16 items-center gap-3 rounded-xl border border-[var(--line)] bg-[#fafcf9] p-4 text-sm font-bold"
                    >
                      <LoaderCircle
                        aria-hidden="true"
                        className="shrink-0 animate-spin text-[var(--brand)]"
                        size={19}
                      />
                      {operation}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : null}

        {stage === "result" && result ? (
          <div className="mt-6 space-y-6">
            <section className="rounded-[24px] border border-[#bcd8c8] bg-white p-6 sm:p-8">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-[var(--mint)] text-[var(--brand)]">
                <CheckCircle2 aria-hidden="true" size={25} />
              </div>
              <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">
                Household check complete
              </p>
              <h1 className="mt-3 max-w-3xl text-3xl font-black tracking-[-0.045em] sm:text-5xl">
                Your household needs attention in {result.distinctSituations} different ways
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-[var(--muted)]">
                VoteReady checked each fictional voter and turned the available source facts into a
                separate next step for every person.
              </p>

              <section aria-labelledby="completed-checks-heading" className="mt-7">
                <h2 id="completed-checks-heading" className="text-lg font-black">
                  Checks completed
                </h2>
                <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                  {checkOperations.map((operation) => (
                    <li key={operation} className="flex items-center gap-2 text-sm font-semibold">
                      <CheckCircle2 aria-hidden="true" className="text-[var(--brand)]" size={17} />
                      {operation.replace("Checking", "Checked")}
                    </li>
                  ))}
                </ul>
              </section>

              <div className="mt-7 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { icon: UsersRound, value: result.votersChecked, label: "voters checked" },
                  { icon: FileClock, value: result.upcomingHearings, label: "upcoming hearings" },
                  { icon: FileText, value: result.legacyMappingIssues, label: "old records to link" },
                  { icon: AlertTriangle, value: result.unresolvedRecords, label: "unresolved status" },
                ].map(({ icon: Icon, value, label }) => (
                  <div
                    key={label}
                    aria-label={`${value} ${label}`}
                    className="rounded-2xl bg-[#f6f9f7] p-4"
                  >
                    <Icon aria-hidden="true" className="text-[var(--brand)]" size={19} />
                    <p className="mt-3 text-3xl font-black">{value}</p>
                    <p className="mt-1 text-xs font-bold leading-5 text-[var(--muted)]">{label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-[24px] border border-[#c7d8ef] bg-[var(--blue)] p-6 sm:p-8">
              <MapPinned aria-hidden="true" className="text-[var(--blue-ink)]" size={24} />
              <h2 className="mt-4 text-2xl font-black tracking-[-0.035em] text-[var(--blue-ink)]">
                This household has {result.officialAssignments} different election-official assignments.
              </h2>
              <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-[var(--blue-ink)]">
                People living in the same household can still be attached to different polling
                parts or officials, so their SIR journeys may need to be handled separately.
              </p>
              <p className="mt-3 text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--blue-ink)]">
                Demo assignments
              </p>
            </section>

            <section aria-labelledby="result-members-heading">
              <h2 id="result-members-heading" className="text-2xl font-black tracking-[-0.035em] sm:text-3xl">
                {result.votersChecked === 4
                  ? "Four people, four situations"
                  : `${result.votersChecked} ${result.votersChecked === 1 ? "person" : "people"}, checked separately`}
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {result.members.map((member) => (
                  <article key={member.id} className="rounded-2xl border border-[var(--line)] bg-white p-5">
                    <p className="text-xs font-extrabold uppercase tracking-[0.13em] text-[var(--muted)]">
                      {member.relationship}
                    </p>
                    <h3 className="mt-2 text-xl font-black">{member.name}</h3>
                    <p className="mt-3 font-extrabold text-[var(--brand-dark)]">{member.situationTitle}</p>
                    <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{member.explanation}</p>
                    {member.isUnknown ? (
                      <div className="mt-4 rounded-xl border border-[#efc3b8] bg-[var(--rose)] p-4 text-sm font-bold leading-6 text-[var(--rose-ink)]">
                        <p>This does not prove deletion.</p>
                        <p>This does not prove that no notice exists.</p>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            </section>

            <section className="rounded-[24px] bg-[var(--ink)] p-6 text-white sm:p-8">
              <h2 className="text-2xl font-black tracking-[-0.035em]">What happens next?</h2>
              <p className="mt-3 max-w-2xl text-sm font-semibold leading-6 text-[#dce8e4]">
                VoteReady now turns each person&apos;s status into their next required action. Continue
                to the household plan to see what to handle first.
              </p>
              <div className="mt-6">
                <PrimaryLink href="/household">See my family&apos;s action plan</PrimaryLink>
              </div>
            </section>
          </div>
        ) : null}
      </div>
    </div>
  );
}
