import { SiteHeader } from "@/components/layout/site-header";
import { ArrowLeft, UserRoundX } from "lucide-react";
import Link from "next/link";

export default function HouseholdNotFound() {
  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader />
      <div className="page-shell grid min-h-[70vh] place-items-center py-12">
        <div className="max-w-lg text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-[var(--blue)] text-[var(--blue-ink)]">
            <UserRoundX aria-hidden="true" size={27} />
          </span>
          <h1 className="mt-5 text-3xl font-black tracking-[-0.04em]">Family member not found</h1>
          <p className="mt-3 text-base leading-7 text-[var(--muted)]">
            This person is not part of the synthetic demo household. No voter status was inferred.
          </p>
          <Link href="/household" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]">
            <ArrowLeft aria-hidden="true" size={18} />
            Return to household
          </Link>
        </div>
      </div>
    </main>
  );
}
