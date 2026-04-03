"use client";

import { FormEvent, useState } from "react";
import { Icon } from "@/components/icons";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("Join the list");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email) return;
    setPending(true);

    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    setPending(false);

    if (response.ok) {
      setEmail("");
      setMessage("Subscribed");
      return;
    }

    setMessage("Try again");
  }

  return (
    <form className="space-y-3" onSubmit={handleSubmit}>
      <label className="editorial-kicker text-white/45">Newsletter</label>
      <div className="flex items-center overflow-hidden rounded-none border border-white/10 bg-white/5">
        <input
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-white/28"
          onChange={(event) => setEmail(event.target.value)}
          placeholder={message}
          type="email"
          value={email}
        />
        <button
          className="flex h-12 w-12 items-center justify-center text-[#cbbeff] transition hover:bg-white/6 disabled:opacity-45"
          disabled={pending}
          type="submit"
        >
          <Icon className="h-4 w-4" name="arrowRight" />
        </button>
      </div>
    </form>
  );
}
