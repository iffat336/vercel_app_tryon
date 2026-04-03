"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function AccountRegisterForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    setPending(false);

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Account creation failed");
      return;
    }

    router.push(nextPath);
    router.refresh();
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="editorial-kicker text-white/34">Name</label>
        <input
          className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
          onChange={(event) => setName(event.target.value)}
          required
          type="text"
          value={name}
        />
      </div>
      <div>
        <label className="editorial-kicker text-white/34">Email</label>
        <input
          className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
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
        {pending ? "Creating" : "Create Account"}
        <Icon className="h-4 w-4" name="arrowRight" />
      </button>
    </form>
  );
}
