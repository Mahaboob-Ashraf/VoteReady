import type { FactProvenance, FactSemantic, StatusFact } from "@/lib/sir/member-journey";
import { AlertTriangle, CheckCircle2, CircleHelp, Sparkles } from "lucide-react";

const semantics: Record<FactSemantic, { classes: string; icon: typeof CheckCircle2 }> = {
  confirmed: { classes: "bg-[var(--mint)] text-[var(--brand-dark)]", icon: CheckCircle2 },
  attention: { classes: "bg-[var(--amber)] text-[var(--amber-ink)]", icon: AlertTriangle },
  unknown: { classes: "bg-[var(--blue)] text-[var(--blue-ink)]", icon: CircleHelp },
  derived: { classes: "bg-[#f1efff] text-[#57458c]", icon: Sparkles },
};

const provenanceLabel: Record<FactProvenance, string> = {
  "synthetic-source": "Demo record",
  "voteready-rules": "VoteReady guidance",
  unavailable: "Source information unavailable",
};

export function StatusFacts({ facts }: { facts: StatusFact[] }) {
  return (
    <section aria-labelledby="status-overview-heading">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">What VoteReady knows</p>
        <h2 id="status-overview-heading" className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">Status overview</h2>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {facts.map((fact) => {
          const presentation = semantics[fact.semantic];
          const Icon = presentation.icon;
          return (
            <article key={fact.label} className="rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${presentation.classes}`}>
                  <Icon aria-hidden="true" size={18} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-xs font-extrabold uppercase tracking-[0.1em] text-[var(--muted)]">{fact.label}</h3>
                  <p className="mt-1.5 break-words text-sm font-extrabold leading-5">{fact.value}</p>
                  <p className="mt-2 text-xs font-semibold leading-5 text-[var(--muted)]">{provenanceLabel[fact.provenance]}</p>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
