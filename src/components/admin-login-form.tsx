"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function AdminLoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ username, password }),
    });

    setPending(false);

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Login failed");
      return;
    }

    router.push(nextPath || "/admin");
    router.refresh();
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="editorial-kicker text-white/34">Username</label>
        <input
          className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
          onChange={(event) => setUsername(event.target.value)}
          required
          type="text"
          value={username}
        />
      </div>
      <div>
        <label className="editorial-kicker text-white/34">Password</label>
        <input
          className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
      </div>
      {error ? <div className="text-sm text-[#ffb4ab]">{error}</div> : null}
      <button
        className="lavender-gradient flex h-14 w-full items-center justify-center gap-3 rounded-[0.3rem] font-display text-xs font-extrabold uppercase tracking-[0.26em] text-[#23014d] disabled:opacity-45"
        disabled={pending}
        type="submit"
      >
        {pending ? "Signing In" : "Enter Admin"}
        <Icon className="h-4 w-4" name="arrowRight" />
      </button>
    </form>
  );
}
