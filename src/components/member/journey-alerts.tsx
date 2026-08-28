import type { JourneyAlert } from "@/lib/sir/member-journey";
import { AlertTriangle, CircleHelp, UsersRound } from "lucide-react";

const presentations = {
  warning: {
    classes: "border-[#efd39a] bg-[var(--amber)] text-[var(--amber-ink)]",
    icon: AlertTriangle,
  },
  unresolved: {
    classes: "border-[#cbd8f1] bg-[var(--blue)] text-[var(--blue-ink)]",
    icon: CircleHelp,
  },
  coordination: {
    classes: "border-[#cce2d5] bg-[var(--mint)] text-[var(--brand-dark)]",
    icon: UsersRound,
  },
};

export function JourneyAlerts({ alerts }: { alerts: JourneyAlert[] }) {
  if (alerts.length === 0) return null;
  return (
    <section aria-label="Important status information" className="space-y-3">
      {alerts.map((alert) => {
        const presentation = presentations[alert.tone];
        const Icon = presentation.icon;
        return (
          <article key={alert.title} className={`flex items-start gap-3 rounded-2xl border p-4 sm:p-5 ${presentation.classes}`}>
            <Icon className="mt-0.5 shrink-0" aria-hidden="true" size={20} />
            <div>
              <h2 className="font-extrabold">{alert.title}</h2>
              <p className="mt-1 text-sm font-semibold leading-6">{alert.body}</p>
            </div>
          </article>
        );
      })}
    </section>
  );
}
