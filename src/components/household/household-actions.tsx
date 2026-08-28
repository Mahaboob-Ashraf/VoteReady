import type { HouseholdActionView } from "@/lib/sir/member-journey";
import { formatShortCitizenDate } from "@/lib/utils/format-date";
import { ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";

const priorityTone = {
  Urgent: "bg-[var(--rose)] text-[var(--rose-ink)]",
  Next: "bg-[#fff7e5] text-[#75520b]",
  "Needs attention": "bg-[var(--amber)] text-[var(--amber-ink)]",
  Unresolved: "bg-[var(--blue)] text-[var(--blue-ink)]",
};

export function HouseholdActions({ actions }: { actions: HouseholdActionView[] }) {
  return (
    <section aria-labelledby="household-actions-heading" className="mt-10">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Start here</p>
          <h2 id="household-actions-heading" className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">
            Household actions
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-[var(--muted)]">
          Ordered by urgency and known hearing date, so your family can handle the closest deadline first.
        </p>
      </div>

      {actions.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-[var(--line)] bg-white p-6 text-sm text-[var(--muted)]">
          No pending household actions are saved right now.
        </div>
      ) : (
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          {actions.map((action) => (
            <Link
              key={action.memberId}
              href={action.href}
              aria-label={`${action.priorityLabel}: ${action.memberName}. ${action.action}`}
              className="group flex min-h-36 flex-col rounded-2xl border border-[var(--line)] bg-white p-5 shadow-[0_8px_24px_rgba(22,53,47,0.04)] transition hover:-translate-y-0.5 hover:border-[#b9d3c5] hover:shadow-[0_12px_28px_rgba(22,53,47,0.08)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide ${priorityTone[action.priorityLabel]}`}>
                  {action.priorityLabel}
                </span>
                {action.dueDate && (
                  <span className="flex items-center gap-1.5 text-sm font-extrabold text-[var(--rose-ink)]">
                    <CalendarDays aria-hidden="true" size={16} />
                    {formatShortCitizenDate(action.dueDate)}
                  </span>
                )}
              </div>
              <h3 className="mt-4 text-lg font-black tracking-[-0.02em]">{action.memberName}</h3>
              <p className="mt-0.5 text-xs font-semibold text-[var(--muted)]">{action.relationship} · {action.context}</p>
              <p className="mt-3 flex items-center gap-2 text-sm font-extrabold text-[var(--brand)]">
                {action.action}
                <ArrowRight className="transition group-hover:translate-x-1" aria-hidden="true" size={17} />
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
