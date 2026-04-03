"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function AccountLogoutButton() {
  const router = useRouter();

  return (
    <button
      className="inline-flex items-center gap-3 rounded-[0.3rem] border border-white/10 bg-white/4 px-5 py-4 font-display text-[11px] font-extrabold uppercase tracking-[0.22em] text-white"
      onClick={async () => {
        await fetch("/api/auth/session", { method: "DELETE" });
        router.push("/");
        router.refresh();
      }}
      type="button"
    >
      Sign Out
      <Icon className="h-4 w-4" name="arrowRight" />
    </button>
  );
}
