import type { TimelineStep } from "@/lib/sir/member-journey";
import { formatCitizenDate } from "@/lib/utils/format-date";
import { AlertTriangle, Check, CircleHelp, ArrowRight } from "lucide-react";

const timelinePresentation = {
  complete: { icon: Check, classes: "bg-[var(--mint)] text-[var(--brand)]" },
  attention: { icon: AlertTriangle, classes: "bg-[var(--amber)] text-[var(--amber-ink)]" },
  unknown: { icon: CircleHelp, classes: "bg-[var(--blue)] text-[var(--blue-ink)]" },
  next: { icon: ArrowRight, classes: "bg-[var(--brand)] text-white" },
};

export function StatusTimeline({ steps }: { steps: TimelineStep[] }) {
  return (
    <section aria-labelledby="timeline-heading" className="rounded-[22px] border border-[var(--line)] bg-white p-5 sm:p-7">
      <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Status history</p>
      <h2 id="timeline-heading" className="mt-2 text-2xl font-black tracking-[-0.035em]">SIR journey so far</h2>
      <ol className="mt-6 space-y-0">
        {steps.map((step, index) => {
          const presentation = timelinePresentation[step.state];
          const Icon = presentation.icon;
          return (
            <li key={step.label} className="relative flex gap-4 pb-6 last:pb-0">
              {index < steps.length - 1 && <span className="absolute left-[17px] top-9 h-[calc(100%-30px)] w-px bg-[var(--line)]" aria-hidden="true" />}
              <span className={`relative z-10 grid size-9 shrink-0 place-items-center rounded-full ${presentation.classes}`}>
                <Icon aria-hidden="true" size={17} />
              </span>
              <div className="pt-0.5">
                <h3 className="text-sm font-extrabold">{step.label}</h3>
                <p className="mt-1 text-sm leading-5 text-[var(--muted)]">
                  {step.date ? formatCitizenDate(step.date) : step.detail}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
