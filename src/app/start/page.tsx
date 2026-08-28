import { SiteHeader } from "@/components/layout/site-header";
import { HouseholdSIRCheck } from "@/components/onboarding/household-sir-check";
import { getDemoSetupMemberIds, hasDemoSession } from "@/lib/demo/demo-session";
import { getDemoHouseholdSetup } from "@/server/services/household-check-service";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default async function StartPage() {
  await connection();
  if (!(await hasDemoSession())) redirect("/login");
  const memberIds = await getDemoSetupMemberIds();
  if (memberIds.length === 0) redirect("/setup");
  const setup = await getDemoHouseholdSetup(memberIds);

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader showStartOver />
      <HouseholdSIRCheck setup={setup} />
    </main>
  );
}
