import type { LucideIcon } from "lucide-react";

export function SummaryCard({
  icon: Icon,
  value,
  label,
  tone,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
  tone: "urgent" | "unresolved" | "attention" | "safe";
}) {
  const tones = {
    urgent: "bg-[var(--rose)] text-[var(--rose-ink)]",
    unresolved: "bg-[var(--blue)] text-[var(--blue-ink)]",
    attention: "bg-[var(--amber)] text-[var(--amber-ink)]",
    safe: "bg-[var(--mint)] text-[var(--brand-dark)]",
  };

  return (
    <article className="flex items-center gap-4 rounded-2xl border border-[var(--line)] bg-white p-4 sm:p-5">
      <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${tones[tone]}`}>
        <Icon aria-hidden="true" size={21} />
      </span>
      <div>
        <p className="text-2xl font-black leading-none">{value}</p>
        <p className="mt-1 text-sm font-semibold text-[var(--muted)]">{label}</p>
      </div>
    </article>
  );
}
