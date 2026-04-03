"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminLogoutButton() {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function handleLogout() {
    setPending(true);
    await fetch("/api/admin/session", { method: "DELETE" });
    setPending(false);
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <button
      className="inline-flex items-center gap-3 rounded-[0.3rem] border border-white/10 bg-white/4 px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white disabled:opacity-45"
      disabled={pending}
      onClick={handleLogout}
      type="button"
    >
      {pending ? "Signing Out" : "Logout"}
    </button>
  );
}
