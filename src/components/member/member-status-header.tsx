import type { DemoMemberJourneyView } from "@/server/services/get-demo-household";
import { AlertCircle, CircleHelp, Clock3, ShieldCheck } from "lucide-react";

const severityPresentation = {
  urgent: { label: "Urgent action", classes: "bg-[var(--rose)] text-[var(--rose-ink)]", icon: Clock3 },
  attention: { label: "Attention needed", classes: "bg-[var(--amber)] text-[var(--amber-ink)]", icon: AlertCircle },
  unresolved: { label: "Status unresolved", classes: "bg-[var(--blue)] text-[var(--blue-ink)]", icon: CircleHelp },
  safe: { label: "No urgent action", classes: "bg-[var(--mint)] text-[var(--brand-dark)]", icon: ShieldCheck },
};

export function MemberStatusHeader({ view }: { view: DemoMemberJourneyView }) {
  const presentation = severityPresentation[view.journey.severity];
  const Icon = presentation.icon;

  return (
    <header className="rounded-[24px] border border-[var(--line)] bg-white p-5 shadow-[0_16px_45px_rgba(22,53,47,0.06)] sm:p-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-sm font-bold text-[var(--muted)]">{view.member.relationship} · Age {view.member.age}</p>
          <h1 className="mt-1 text-3xl font-black tracking-[-0.045em] sm:text-5xl">{view.member.displayName}</h1>
        </div>
        <span className={`inline-flex min-h-10 w-fit items-center gap-2 rounded-full px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide ${presentation.classes}`}>
          <Icon aria-hidden="true" size={17} />
          {presentation.label}
        </span>
      </div>
      <div className="mt-7 border-l-4 border-[var(--brand)] pl-4 sm:pl-5">
        <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-[var(--brand)]">
          VoteReady status: {view.assessment.citizenTitle}
        </p>
        <h2 className="text-2xl font-black leading-tight tracking-[-0.035em] sm:text-3xl">{view.journey.mainMessage}</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-[var(--muted)]">{view.journey.oneLineExplanation}</p>
      </div>
    </header>
  );
}
