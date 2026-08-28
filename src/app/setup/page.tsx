import { DemoDisclosure } from "@/components/common/demo-disclosure";
import { HouseholdSetup } from "@/components/demo/household-setup";
import { SiteHeader } from "@/components/layout/site-header";
import { getDemoSetupMemberIds, hasDemoSession } from "@/lib/demo/demo-session";
import { getDemoHouseholdSetup } from "@/server/services/household-check-service";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export default async function SetupPage() {
  await connection();
  if (!(await hasDemoSession())) redirect("/login");
  const [setup, initialMemberIds] = await Promise.all([getDemoHouseholdSetup(), getDemoSetupMemberIds()]);

  return (
    <main className="min-h-screen bg-[#f8faf7]">
      <SiteHeader showStartOver />
      <div className="page-shell py-8 sm:py-12">
        <HouseholdSetup members={setup.members} initialMemberIds={initialMemberIds} />
        <div className="mt-6"><DemoDisclosure compact /></div>
      </div>
    </main>
  );
}
