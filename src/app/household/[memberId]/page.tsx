import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { HearingDetails } from "@/components/member/hearing-details";
import { JourneyAlerts } from "@/components/member/journey-alerts";
import { MemberStatusHeader } from "@/components/member/member-status-header";
import { NextActionPanel } from "@/components/member/next-action-panel";
import { StatusFacts } from "@/components/member/status-facts";
import { StatusTimeline } from "@/components/member/status-timeline";
import { SiteHeader } from "@/components/layout/site-header";
import { getDemoMemberJourney } from "@/server/services/get-demo-household";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";

export default async function MemberDetailPage({
  params,
}: {
  params: Promise<{ memberId: string }>;
}) {
  await connection();
  const { memberId } = await params;
  const view = await getDemoMemberJourney(memberId);
  if (!view) notFound();

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader />
      <div className="page-shell py-6 sm:py-10">
        <Link
          href="/household"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-extrabold text-[var(--brand)] transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Back to household
        </Link>

        <div className="mt-4">
          <MemberStatusHeader view={view} />
        </div>

        <div className="mt-6">
          <JourneyAlerts alerts={view.journey.alerts} />
        </div>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-8">
            <StatusFacts facts={view.journey.facts} />
            {view.journey.hearing && <HearingDetails hearing={view.journey.hearing} />}
          </div>
          <div className="space-y-6 lg:sticky lg:top-6">
            <NextActionPanel action={view.journey.primaryAction} />
            <StatusTimeline steps={view.journey.timeline} />
          </div>
        </div>

        <div className="mt-8">
          <DemoDisclosure compact />
        </div>
      </div>
    </main>
  );
}
