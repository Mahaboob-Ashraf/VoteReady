"use client";

import { DEMO_MEMBER_IDS } from "@/lib/demo/demo-account";
import { ArrowRight, CheckCircle2, Plus, Trash2, UserRound, UsersRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

interface DemoMemberOption {
  id: string;
  name: string;
  relationship: string;
  age: number;
  syntheticEpic: string;
}

export function HouseholdSetup({ members, initialMemberIds }: { members: DemoMemberOption[]; initialMemberIds: string[] }) {
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState(initialMemberIds);
  const [memberToAdd, setMemberToAdd] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selectedMembers = useMemo(() => members.filter(({ id }) => selectedIds.includes(id)), [members, selectedIds]);
  const availableMembers = members.filter(({ id }) => !selectedIds.includes(id));

  function useDemoHousehold() {
    setSelectedIds([...DEMO_MEMBER_IDS]);
    setMemberToAdd("");
    setError(null);
  }

  function addMember() {
    if (!memberToAdd) {
      setError("Choose a fictional demo member to add.");
      return;
    }
    if (selectedIds.includes(memberToAdd)) {
      setError("That household member has already been added.");
      return;
    }
    setSelectedIds((current) => [...current, memberToAdd]);
    setMemberToAdd("");
    setError(null);
  }

  function removeMember(memberId: string) {
    setSelectedIds((current) => current.filter((id) => id !== memberId));
    setError(null);
  }

  async function continueToStart() {
    if (selectedIds.length === 0) {
      setError("Add at least one demo household member before continuing.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/demo/setup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ memberIds: selectedIds }),
      });
      const result = (await response.json()) as { redirectUrl?: string; error?: string };
      if (!response.ok || !result.redirectUrl) throw new Error(result.error ?? "The demo household could not be saved.");
      router.push(result.redirectUrl);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The demo household could not be saved.");
      setPending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
      <aside className="rounded-[24px] border border-[var(--line)] bg-white p-6 sm:p-8">
        <span className="grid size-12 place-items-center rounded-2xl bg-[var(--mint)] text-[var(--brand)]"><UsersRound aria-hidden="true" size={24} /></span>
        <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Household setup</p>
        <h1 className="mt-3 text-3xl font-black tracking-[-0.045em] sm:text-5xl">Who should VoteReady check?</h1>
        <p className="mt-4 text-base leading-7 text-[var(--muted)]">Add the voters in your household. VoteReady checks each person separately because family members can have different records, notices, polling parts, and assigned officials.</p>
        <div className="mt-6 rounded-2xl border border-[#efd39a] bg-[var(--amber)] p-4 text-sm font-semibold leading-6 text-[var(--amber-ink)]">
          Demo voter references are fictional. Do not enter a real EPIC, voter ID, or family member.
        </div>
      </aside>

      <section aria-labelledby="selected-household-heading" className="rounded-[24px] border border-[var(--line)] bg-white p-6 shadow-[0_16px_45px_rgba(22,53,47,0.06)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div><p className="text-xs font-extrabold uppercase tracking-[0.15em] text-[var(--brand)]">Riverstone household</p><h2 id="selected-household-heading" className="mt-2 text-2xl font-black sm:text-3xl">Your demo household</h2><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{selectedMembers.length} {selectedMembers.length === 1 ? "member" : "members"} selected</p></div>
          <button type="button" onClick={useDemoHousehold} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-5 py-3 text-sm font-extrabold text-white shadow-[0_8px_24px_rgba(20,108,90,0.16)] transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)]">
            <CheckCircle2 aria-hidden="true" size={18} />Use demo household
          </button>
        </div>

        {selectedMembers.length ? (
          <ul aria-label="Selected demo household members" className="mt-6 grid gap-3 sm:grid-cols-2">
            {selectedMembers.map((member) => (
              <li key={member.id} className="flex items-start gap-3 rounded-2xl border border-[var(--line)] bg-[#fafcf9] p-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--mint)] text-[var(--brand)]"><UserRound aria-hidden="true" size={19} /></span>
                <div className="min-w-0 flex-1"><p className="font-black">{member.name}</p><p className="mt-0.5 text-xs font-semibold text-[var(--muted)]">{member.relationship} · Age {member.age}</p><p className="mt-2 break-words text-sm font-extrabold text-[var(--brand)]"><span className="block text-[10px] uppercase tracking-wide text-[var(--muted)]">Demo voter reference</span>{member.syntheticEpic}</p></div>
                <button type="button" onClick={() => removeMember(member.id)} aria-label={`Remove ${member.name} from household`} className="grid size-10 shrink-0 place-items-center rounded-lg text-[var(--muted)] transition hover:bg-[var(--rose)] hover:text-[var(--rose-ink)] focus-visible:outline-3 focus-visible:outline-[var(--brand)]"><Trash2 aria-hidden="true" size={17} /></button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[#bfd4c7] bg-[#f8faf7] p-6 text-center"><UsersRound aria-hidden="true" className="mx-auto text-[var(--brand)]" size={27} /><p className="mt-3 font-black">No members added yet</p><p className="mt-1 text-sm text-[var(--muted)]">Use the complete demo household or add from the supported fictional directory below.</p></div>
        )}

        <section aria-labelledby="add-member-heading" className="mt-7 border-t border-[var(--line)] pt-6">
          <h3 id="add-member-heading" className="text-xl font-black">Add family member</h3>
          <p className="mt-2 text-sm leading-6 text-[var(--muted)]">Choose from the fictional directory. Each option shows the name and demo EPIC / voter ID reference that would identify the record.</p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="flex-1"><label htmlFor="demo-member" className="text-sm font-extrabold">Name and demo EPIC / voter ID</label><select id="demo-member" value={memberToAdd} onChange={(event) => setMemberToAdd(event.target.value)} disabled={availableMembers.length === 0} className="mt-2 min-h-12 w-full rounded-xl border border-[var(--line)] bg-[#f8faf7] px-4 py-3 text-sm font-bold focus-visible:outline-3 focus-visible:outline-[var(--brand)]"><option value="">{availableMembers.length ? "Choose a demo member" : "All demo members added"}</option>{availableMembers.map((member) => <option key={member.id} value={member.id}>{member.name} — {member.syntheticEpic}</option>)}</select></div>
            <button type="button" onClick={addMember} disabled={availableMembers.length === 0} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-[var(--brand)] px-5 py-3 text-sm font-extrabold text-[var(--brand)] transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-not-allowed disabled:opacity-50 sm:self-end"><Plus aria-hidden="true" size={18} />Add member</button>
          </div>
        </section>

        {error && <p role="alert" aria-live="assertive" className="mt-5 rounded-xl bg-[var(--rose)] p-4 text-sm font-bold text-[var(--rose-ink)]">{error}</p>}
        <button type="button" onClick={() => void continueToStart()} disabled={pending} className="mt-7 inline-flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-[var(--brand)] px-6 py-3 text-base font-extrabold text-white shadow-[0_8px_24px_rgba(20,108,90,0.2)] transition hover:bg-[var(--brand-dark)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[var(--brand)] disabled:cursor-wait disabled:opacity-60">
          {pending ? "Saving household…" : "Continue with this household"}{!pending && <ArrowRight aria-hidden="true" size={19} />}
        </button>
      </section>
    </div>
  );
}
