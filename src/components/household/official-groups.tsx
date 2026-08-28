import type { OfficialGroup } from "@/lib/sir/member-journey";
import { MapPinned, UsersRound } from "lucide-react";
import Link from "next/link";
import { citizenDemoLabel } from "@/lib/utils/citizen-demo-label";

export function OfficialGroups({ groups }: { groups: OfficialGroup[] }) {
  return (
    <section aria-labelledby="officials-heading" className="mt-10 rounded-[22px] border border-[var(--line)] bg-white p-5 sm:p-7">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[var(--mint)] text-[var(--brand)]">
          <MapPinned aria-hidden="true" size={21} />
        </span>
        <div>
          <h2 id="officials-heading" className="text-2xl font-black tracking-[-0.035em]">Your election officials</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
            Members of the same household may be assigned to different polling parts or election officials. These demo assignments are fictional.
          </p>
        </div>
      </div>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {groups.map((group) => (
          <article key={group.id} className="rounded-xl border border-[var(--line)] bg-[#fafcf9] p-4">
            <h3 className="flex items-center gap-2 text-sm font-extrabold">
              <UsersRound className="text-[var(--brand)]" aria-hidden="true" size={17} />
              {citizenDemoLabel(group.label)}
            </h3>
            <ul className="mt-3 space-y-2">
              {group.members.map((member) => (
                <li key={member.id}>
                  <Link
                    href={`/household/${member.id}`}
                    className="flex min-h-10 items-center justify-between rounded-lg px-2 text-sm font-bold transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]"
                  >
                    {member.name}
                    <span className="text-xs font-semibold text-[var(--muted)]">Part {member.partNumber}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
