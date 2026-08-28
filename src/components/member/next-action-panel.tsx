import type { PrimaryMemberAction } from "@/lib/sir/member-journey";
import { formatCitizenDate } from "@/lib/utils/format-date";
import { ArrowRight, CalendarDays, CircleHelp } from "lucide-react";
import Link from "next/link";

export function NextActionPanel({ action }: { action: PrimaryMemberAction }) {
  return (
    <section aria-labelledby="next-action-heading" className="rounded-[22px] bg-[var(--brand-dark)] p-5 text-white shadow-[0_16px_40px_rgba(13,78,65,0.2)] sm:p-7">
      <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[#a9dfca]">Your clearest next step</p>
      <h2 id="next-action-heading" className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">What should I do now?</h2>
      <h3 className="mt-6 text-xl font-extrabold">{action.title}</h3>
      <p className="mt-2 text-sm leading-6 text-[#d9ebe4]">{action.rationale}</p>
      {action.deadline && (
        <p className="mt-4 flex items-center gap-2 text-sm font-extrabold">
          <CalendarDays aria-hidden="true" size={18} />
          Known date: {formatCitizenDate(action.deadline)}
        </p>
      )}
      <div className="mt-5 flex items-start gap-2 rounded-xl bg-white/10 p-3.5 text-xs leading-5 text-[#e2efe9]">
        <CircleHelp className="mt-0.5 shrink-0" aria-hidden="true" size={16} />
        <p><strong>Still unknown:</strong> {action.unknown}</p>
      </div>
      <Link
        href={action.href}
        className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-[var(--brand-dark)] transition hover:bg-[#eef8f3] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-white sm:w-auto"
      >
        {action.ctaLabel}
        <ArrowRight aria-hidden="true" size={18} />
      </Link>
    </section>
  );
}
