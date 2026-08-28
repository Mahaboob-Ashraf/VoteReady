import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { ResetDemoHousehold } from "@/components/demo/reset-demo-household";
import { HouseholdActions } from "@/components/household/household-actions";
import { MemberCard } from "@/components/household/member-card";
import { OfficialGroups } from "@/components/household/official-groups";
import { SummaryCard } from "@/components/household/summary-card";
import { SiteHeader } from "@/components/layout/site-header";
import { getDemoSetupMemberIds, hasDemoSession } from "@/lib/demo/demo-session";
import { getDemoHouseholdView } from "@/server/services/get-demo-household";
import { AlertTriangle, CalendarDays, CalendarClock, FileQuestion, MapPinned } from "lucide-react";
import { connection } from "next/server";

export default async function HouseholdPage() {
  await connection();
  const signedIn = await hasDemoSession();
  const memberIds = signedIn ? await getDemoSetupMemberIds() : [];
  const view = await getDemoHouseholdView(undefined, memberIds.length ? memberIds : undefined);
  const householdDescription = view.members.length === 4
    ? "Four people, four different situations. Start with the urgent actions below."
    : `${view.members.length} ${view.members.length === 1 ? "person" : "people"}, checked separately. Start with the urgent actions below.`;

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader showStartOver={signedIn} />
      <div className="page-shell py-8 sm:py-12">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Your demo household</p>
            <h1 className="mt-2 text-3xl font-black tracking-[-0.045em] sm:text-5xl">{view.household.name}</h1>
            <p className="mt-3 max-w-xl text-base leading-7 text-[var(--muted)]">
              {householdDescription}
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            <div className="flex items-center gap-2 rounded-xl border border-[#cfe1d7] bg-[var(--mint)] px-4 py-3 text-sm font-bold text-[var(--brand-dark)]">
              <MapPinned aria-hidden="true" size={19} />
              {view.summary.officialAssignments} different official assignments
            </div>
            <ResetDemoHousehold />
          </div>
        </div>

        <section aria-label="Household summary" className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard icon={CalendarClock} value={view.summary.urgentActions} label="urgent actions" tone="urgent" />
          <SummaryCard icon={FileQuestion} value={view.summary.unresolvedRecords} label="unresolved members" tone="unresolved" />
          <SummaryCard icon={CalendarDays} value={view.summary.upcomingHearings} label="upcoming hearings" tone="safe" />
          <SummaryCard icon={AlertTriangle} value={view.summary.legacyMappingIssues} label="legacy mapping needs" tone="attention" />
        </section>

        <HouseholdActions actions={view.actions} />

        <section aria-labelledby="family-heading" className="mt-10">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Every person</p>
            <h2 id="family-heading" className="mt-2 text-2xl font-black tracking-[-0.035em] sm:text-3xl">Family status</h2>
          </div>
          <div className="mt-5 grid gap-5 lg:grid-cols-2">
          {view.members.map((member) => (
            <MemberCard key={member.member.id} member={member} />
          ))}
          </div>
        </section>

        <OfficialGroups groups={view.officialGroups} />

        <div className="mt-8">
          <DemoDisclosure compact />
        </div>
      </div>
    </main>
  );
}
