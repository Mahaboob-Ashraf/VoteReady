import { ArrowRight } from "lucide-react";
import Link from "next/link";

export function PrimaryLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-13 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-base font-extrabold text-white shadow-[0_8px_24px_rgba(20,108,90,0.2)] transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]"
    >
      {children}
      <ArrowRight aria-hidden="true" size={19} />
    </Link>
  );
}
