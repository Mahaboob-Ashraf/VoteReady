import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { DemoLoginForm } from "@/components/demo/demo-login-form";
import { SiteHeader } from "@/components/layout/site-header";
import { hasDemoSession } from "@/lib/demo/demo-session";
import { CheckCircle2, MessageSquareOff, ShieldCheck, UsersRound } from "lucide-react";
import { redirect } from "next/navigation";

export default async function LoginPage() {
  if (await hasDemoSession()) redirect("/setup");

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader />
      <div className="page-shell grid gap-8 py-8 lg:grid-cols-[1.05fr_0.8fr] lg:items-start lg:py-14">
        <section className="rounded-[28px] bg-[var(--brand-dark)] p-7 text-white sm:p-10 lg:min-h-[560px]">
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-[#a9dfca]">Demo account</p>
          <h1 className="mt-4 max-w-xl text-4xl font-black leading-[1.02] tracking-[-0.055em] sm:text-6xl">Sign in to your demo account</h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-[#d9ebe4] sm:text-lg">This prototype uses a simulated mobile account and OTP. No SMS is sent, and no government login or voter portal is contacted.</p>
          <ol className="mt-8 grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { icon: ShieldCheck, title: "Sign in", text: "Use the visible demo credentials." },
              { icon: UsersRound, title: "Set up household", text: "Choose only fictional supported voters." },
              { icon: CheckCircle2, title: "Check separately", text: "See a clear next step for every person." },
            ].map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="flex items-start gap-3 rounded-xl bg-white/10 p-4">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-[var(--brand-dark)]"><Icon aria-hidden="true" size={18} /></span>
                <div><p className="text-xs font-extrabold uppercase tracking-wide text-[#a9dfca]">Step {index + 1}</p><h2 className="mt-1 font-black">{title}</h2><p className="mt-1 text-sm leading-5 text-[#d9ebe4]">{text}</p></div>
              </li>
            ))}
          </ol>
          <p className="mt-7 flex items-center gap-2 text-sm font-bold text-[#d9ebe4]"><MessageSquareOff aria-hidden="true" size={18} />No real phone number or identity verification is used.</p>
        </section>
        <div>
          <DemoLoginForm />
          <div className="mt-5"><DemoDisclosure compact /></div>
        </div>
      </div>
    </main>
  );
}
