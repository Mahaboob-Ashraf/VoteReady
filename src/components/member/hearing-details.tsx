import type { HearingDetails as HearingDetailsModel } from "@/lib/sir/member-journey";
import { formatCitizenDate } from "@/lib/utils/format-date";
import { CalendarDays, Clock3, FileText, MapPin } from "lucide-react";

export function HearingDetails({ hearing }: { hearing: HearingDetailsModel }) {
  const rows = [
    { label: "Date", value: formatCitizenDate(hearing.date), icon: CalendarDays },
    { label: "Time", value: hearing.time ?? "Not provided by the source", icon: Clock3 },
    { label: "Venue", value: hearing.venue ?? "Not provided by the source", icon: MapPin },
    {
      label: "Notice reference",
      value: hearing.noticeReference ?? "Not provided by the source",
      icon: FileText,
    },
  ];

  return (
    <section aria-labelledby="hearing-heading" className="rounded-[22px] border border-[#f0d6cf] bg-white p-5 sm:p-7">
      <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--rose-ink)]">Known hearing details</p>
      <h2 id="hearing-heading" className="mt-2 text-2xl font-black tracking-[-0.035em]">SIR hearing</h2>
      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        {rows.map(({ label, value, icon: Icon }) => (
          <div key={label} className="flex items-start gap-3 rounded-xl bg-[#faf9f7] p-4">
            <Icon className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden="true" size={18} />
            <div>
              <dt className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--muted)]">{label}</dt>
              <dd className="mt-1 text-sm font-extrabold leading-5">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="mt-4 rounded-xl border border-[var(--line)] p-4">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.1em] text-[var(--muted)]">Notice reason</p>
        <p className="mt-1.5 text-sm font-bold leading-6">
          {hearing.reason ?? "The source did not provide a reason for this notice."}
        </p>
      </div>
    </section>
  );
}
