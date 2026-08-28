"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function StartOverButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function startOver() {
    if (pending) return;
    setPending(true);
    try {
      await fetch("/api/demo/session", { method: "DELETE" });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={startOver}
      className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-lg px-1.5 text-xs font-extrabold text-[var(--brand)] transition hover:bg-[var(--mint)] focus-visible:outline-3 focus-visible:outline-[var(--brand)] disabled:opacity-60 min-[400px]:px-2.5"
    >
      <LogOut aria-hidden="true" className="hidden min-[400px]:block" size={15} />
      {pending ? "Starting over…" : "Start over"}
    </button>
  );
}
