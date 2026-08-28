import { AlertCircle, Check, Clock3, FileSearch } from "lucide-react";

const previewRows = [
  { initials: "AR", name: "Anaya", label: "Hearing scheduled", color: "bg-[var(--rose)]", icon: Clock3 },
  { initials: "KR", name: "Kiran", label: "Find old record", color: "bg-[var(--amber)]", icon: FileSearch },
  { initials: "MR", name: "Meera", label: "Needs verification", color: "bg-[var(--blue)]", icon: AlertCircle },
  { initials: "DR", name: "Dev", label: "Hearing scheduled", color: "bg-[var(--rose)]", icon: Clock3 },
];

export function MiniHouseholdPreview() {
  return (
    <div className="relative mx-auto w-full max-w-[480px]">
      <div className="absolute -left-8 -top-7 size-28 rounded-full bg-[#d9eee2]" />
      <div className="absolute -bottom-6 -right-5 size-24 rounded-[30px] border-2 border-[#f3d899]" />
      <div className="relative rounded-[26px] border border-[var(--line)] bg-white p-5 shadow-[0_24px_70px_rgba(22,53,47,0.12)] sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--brand)]">Demo household</p>
            <p className="mt-1 text-xl font-extrabold tracking-[-0.03em]">4 family members</p>
          </div>
          <span className="grid size-10 place-items-center rounded-full bg-[var(--mint)] text-[var(--brand)]">
            <Check aria-hidden="true" size={20} strokeWidth={3} />
          </span>
        </div>
        <div className="space-y-2.5">
          {previewRows.map(({ initials, name, label, color, icon: Icon }) => (
            <div key={name} className="flex items-center gap-3 rounded-xl border border-[#edf1ee] p-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#f0f5f2] text-xs font-extrabold">
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">{name}</span>
                <span className="block truncate text-xs text-[var(--muted)]">{label}</span>
              </span>
              <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${color}`}>
                <Icon aria-hidden="true" size={17} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
