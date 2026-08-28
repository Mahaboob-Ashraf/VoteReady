import type { MemberView } from "@/server/services/get-demo-household";
import { formatCitizenDate } from "@/lib/utils/format-date";
import { citizenDemoLabel } from "@/lib/utils/citizen-demo-label";
import { AlertCircle, ArrowRight, CalendarDays, MapPin, ShieldQuestion, UserRound } from "lucide-react";
import Link from "next/link";

const statusTone = {
  urgent: "bg-[var(--rose)] text-[var(--rose-ink)] border-[#f4cdc2]",
  attention: "bg-[var(--amber)] text-[var(--amber-ink)] border-[#f1ddb0]",
  unresolved: "bg-[var(--blue)] text-[var(--blue-ink)] border-[#d4def3]",
  safe: "bg-[var(--mint)] text-[var(--brand-dark)] border-[#cce3d5]",
};

export function MemberCard({ member: view }: { member: MemberView }) {
  const { member, assessment, notice, blo } = view;
  const isUrgent = assessment.severity === "urgent";
  const ctaLabel = assessment.state === "HEARING_SCHEDULED"
    ? "Review hearing"
    : assessment.state === "LEGACY_MAPPING_REQUIRED"
      ? "Find old record"
      : assessment.state === "LEGACY_MAPPING_IN_PROGRESS"
        ? "Review confirmed record"
        : "Resolve verification";

  return (
    <Link
      href={`/household/${member.id}`}
      aria-label={`Open ${member.displayName}'s voter-readiness details`}
      className="group block h-full rounded-[22px] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
    >
    <article className="flex h-full flex-col rounded-[22px] border border-[var(--line)] bg-white p-5 shadow-[0_10px_35px_rgba(22,53,47,0.05)] transition group-hover:-translate-y-0.5 group-hover:border-[#b9d3c5] group-hover:shadow-[0_16px_38px_rgba(22,53,47,0.09)] sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#edf4f0] text-[var(--brand)]">
          <UserRound aria-hidden="true" size={22} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-black tracking-[-0.03em]">{member.displayName}</h2>
              <p className="mt-0.5 text-sm text-[var(--muted)]">{member.relationship} · Age {member.age}</p>
            </div>
            {isUrgent && (
              <span className="rounded-full bg-[var(--rose)] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[var(--rose-ink)]">
                Urgent
              </span>
            )}
          </div>
        </div>
      </div>

      <div className={`mt-5 rounded-xl border p-4 ${statusTone[assessment.severity]}`}>
        <div className="flex items-start gap-2.5">
          {assessment.severity === "unresolved" ? (
            <ShieldQuestion className="mt-0.5 shrink-0" aria-hidden="true" size={20} />
          ) : (
            <AlertCircle className="mt-0.5 shrink-0" aria-hidden="true" size={20} />
          )}
          <div>
            <h3 className="font-extrabold leading-5">{assessment.citizenTitle}</h3>
            {assessment.state === "UNKNOWN" && (
              <p className="mt-1.5 text-sm leading-5 opacity-90">This does not prove deletion or that no notice exists.</p>
            )}
          </div>
        </div>
      </div>

      {notice.hearingDate && (
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-[#f7f9f7] p-3.5">
          <CalendarDays className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden="true" size={19} />
          <div className="text-sm">
            <p className="font-extrabold">{formatCitizenDate(notice.hearingDate)}</p>
            <p className="mt-0.5 text-[var(--muted)]">
              {notice.hearingTime ?? "Time not provided"} · {notice.hearingVenue ? citizenDemoLabel(notice.hearingVenue) : "Venue not provided"}
            </p>
          </div>
        </div>
      )}

      <div className="mt-5">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.13em] text-[var(--muted)]">Next step</p>
        <p className="mt-2 flex items-start gap-2 text-sm font-bold leading-6">
          <ArrowRight className="mt-1 shrink-0 text-[var(--brand)]" aria-hidden="true" size={17} />
          {assessment.nextAction}
        </p>
      </div>

      <div className="mt-auto border-t border-[var(--line)] pt-4">
        <div className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]">
          <MapPin className="mt-0.5 shrink-0" aria-hidden="true" size={15} />
          <span>
            Part {member.partNumber} · {citizenDemoLabel(member.pollingStation)}<br />
            {blo ? citizenDemoLabel(blo.displayLabel) : "Official assignment not available"}
          </span>
        </div>
        <p className="mt-3 flex items-center gap-2 text-sm font-extrabold text-[var(--brand)]">
          {ctaLabel}
          <ArrowRight className="transition group-hover:translate-x-1" aria-hidden="true" size={17} />
        </p>
      </div>
    </article>
    </Link>
  );
}
