import { Info } from "lucide-react";

export function DemoDisclosure({ compact = false }: { compact?: boolean }) {
  return (
    <aside
      aria-label="Important demo information"
      className={`flex items-start gap-3 rounded-2xl border border-[#cfded6] bg-[#f5faf7] text-[var(--muted)] ${
        compact ? "p-4 text-xs leading-5" : "p-5 text-sm leading-6"
      }`}
    >
      <Info className="mt-0.5 shrink-0 text-[var(--brand)]" aria-hidden="true" size={18} />
      <p>
        <strong className="text-[var(--ink)]">Demo only—no government system is contacted.</strong>{" "}
        VoteReady is independent, is not affiliated with ECI, and does not determine voter
        eligibility. All people, records, notices, and responses shown here are fictional or simulated.
      </p>
    </aside>
  );
}
