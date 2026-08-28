import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { MiniHouseholdPreview } from "@/components/household/mini-household-preview";
import { SiteHeader } from "@/components/layout/site-header";
import { PrimaryLink } from "@/components/ui/primary-link";
import {
  CheckCircle2,
  FileQuestion,
  Languages,
  ListChecks,
  Route,
  ShieldCheck,
  Split,
  UsersRound,
} from "lucide-react";

export default function Home() {
  return (
    <main>
      <SiteHeader />
      <section className="soft-grid overflow-hidden border-b border-[var(--line)] bg-[#fbfdf9] py-12 sm:py-16 lg:py-20">
        <div className="page-shell grid items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#cfe2d7] bg-white px-3.5 py-2 text-xs font-extrabold text-[var(--brand)] shadow-sm">
              <ShieldCheck aria-hidden="true" size={16} />
              Clear next steps for every family member
            </div>
            <h1 className="max-w-[680px] text-[clamp(2.75rem,7vw,5.25rem)] font-black leading-[0.98] tracking-[-0.065em] text-[var(--ink)]">
              Is your family <span className="text-[var(--brand)]">vote-ready?</span>
            </h1>
            <p className="mt-7 max-w-[610px] text-lg leading-8 text-[var(--muted)] sm:text-xl">
              VoteReady helps households understand what each voter needs to do during SIR—from
              old-record matching to notices and hearing preparation.
            </p>
            <div className="mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <PrimaryLink href="/demo">Start household SIR check</PrimaryLink>
              <span className="flex items-center gap-2 text-sm font-semibold text-[var(--muted)]">
                <CheckCircle2 className="text-[var(--brand)]" aria-hidden="true" size={18} />
                Visible demo credentials · no SMS sent
              </span>
            </div>
          </div>
          <MiniHouseholdPreview />
        </div>
      </section>

      <section className="page-shell py-12 sm:py-16">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--brand)]">One household view</p>
          <h2 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-4xl">From confusing status to a clear next step.</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { icon: UsersRound, title: "Track everyone together", text: "Coordinate different voter situations from one household dashboard." },
            { icon: Languages, title: "Find old multilingual records", text: "Compare Telugu and English identity clues without hiding uncertainty." },
            { icon: ListChecks, title: "Prepare for notices", text: "See what is missing, clarify the details, and get hearing-ready." },
          ].map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-[var(--line)] bg-white p-6">
              <span className="grid size-11 place-items-center rounded-xl bg-[var(--mint)] text-[var(--brand)]">
                <Icon aria-hidden="true" size={21} />
              </span>
              <h3 className="mt-5 text-lg font-extrabold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{text}</p>
            </article>
          ))}
        </div>
        <div className="mt-8">
          <DemoDisclosure />
        </div>
      </section>

      <section className="border-y border-[var(--line)] bg-white py-12 sm:py-16">
        <div className="page-shell">
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--brand)]">Why VoteReady?</p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-4xl">One family can face four different problems.</h2>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Split, title: "Different officials", text: "Members can belong to different polling parts and assignments." },
              { icon: Languages, title: "Different spellings", text: "Older records may use another script or spelling." },
              { icon: FileQuestion, title: "Incomplete notices", text: "A date may appear while the reason, time, or venue is missing." },
              { icon: Route, title: "Government jargon", text: "Citizens need the next action, not another status code." },
            ].map(({ icon: Icon, title, text }) => (
              <article key={title} className="rounded-2xl bg-[#f7faf8] p-5">
                <Icon aria-hidden="true" className="text-[var(--brand)]" size={22} />
                <h3 className="mt-4 font-black">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell py-12 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--brand)]">For reviewers</p>
            <h2 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-4xl">How VoteReady works</h2>
            <ol className="mt-6 space-y-3">
              {[
                "Simulated government facts enter through a dedicated provider boundary.",
                "Gemini interprets multilingual records and notice images.",
                "Deterministic rules decide status, ranking, and next actions.",
                "Citizens explicitly confirm possible identity matches.",
              ].map((step, index) => (
                <li key={step} className="flex items-start gap-3 rounded-xl border border-[var(--line)] bg-white p-4">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--mint)] text-sm font-black text-[var(--brand)]">{index + 1}</span>
                  <p className="pt-1 text-sm font-semibold leading-6">{step}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <article className="rounded-2xl border border-[#cce2d5] bg-[var(--mint)] p-5">
              <h3 className="font-black">Working today</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--brand-dark)]">Household coordination, Supabase persistence, AI image understanding, explainable matching, notice rescue, and hearing readiness.</p>
            </article>
            <article className="rounded-2xl border border-[#efd39a] bg-[var(--amber)] p-5 text-[var(--amber-ink)]">
              <h3 className="font-black">Mocked for this prototype</h3>
              <p className="mt-2 text-sm leading-6">Government authentication and data access, OTP, official notices and responses, submissions, and hearing outcomes.</p>
            </article>
            <PrimaryLink href="/demo">Start the complete demo</PrimaryLink>
          </div>
        </div>
      </section>
    </main>
  );
}
