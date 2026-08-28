import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { StartOverButton } from "@/components/demo/start-over-button";

export function SiteHeader({ showStartOver = false }: { showStartOver?: boolean }) {
  return (
    <header className="border-b border-[var(--line)] bg-white/90">
      <div className="page-shell flex h-18 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5" aria-label="VoteReady home">
          <span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-white">
            <CheckCircle2 aria-hidden="true" size={21} strokeWidth={2.4} />
          </span>
          <span className="text-[19px] font-extrabold tracking-[-0.03em]">VoteReady</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          {showStartOver && <StartOverButton />}
          <span className="rounded-full border border-[#cfe1d7] bg-[var(--mint)] px-3 py-1.5 text-xs font-extrabold text-[var(--brand-dark)]">
            <span className={showStartOver ? "min-[400px]:hidden" : "hidden"}>Demo</span>
            <span className={showStartOver ? "hidden min-[400px]:inline" : undefined}>Synthetic demo</span>
          </span>
        </div>
      </div>
    </header>
  );
}
