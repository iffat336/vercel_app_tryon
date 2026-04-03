"use client";

import { FormEvent, useState } from "react";
import type { CustomerProfile, FitPreference } from "@/types/store";
import { Icon } from "@/components/icons";
import { cmToFeetAndInches, cmToInches, feetAndInchesToCm, inchesToCm } from "@/lib/units";

export function AccountProfileForm({ profile }: { profile: CustomerProfile }) {
  const initialHeight = cmToFeetAndInches(profile.bodyProfile?.heightCm ?? 172);
  const [form, setForm] = useState({
    name: profile.user.name,
    heightFeet: initialHeight.feet,
    heightInches: initialHeight.inches,
    chestIn: cmToInches(profile.bodyProfile?.chestCm ?? 96),
    waistIn: cmToInches(profile.bodyProfile?.waistCm ?? 80),
    fitPreference: profile.bodyProfile?.fitPreference ?? "true-to-size",
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);

    const response = await fetch("/api/account/profile", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: form.name,
        bodyProfile: {
          heightCm: feetAndInchesToCm(Number(form.heightFeet), Number(form.heightInches)),
          chestCm: inchesToCm(Number(form.chestIn)),
          waistCm: inchesToCm(Number(form.waistIn)),
          fitPreference: form.fitPreference,
        },
      }),
    });

    setPending(false);

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Unable to save profile");
      return;
    }

    setMessage("Profile saved");
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div>
        <label className="editorial-kicker text-white/34">Name</label>
        <input
          className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
          onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
          required
          type="text"
          value={form.name}
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block">
          <span className="editorial-kicker text-white/32">Height (ft)</span>
          <input
            className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
            max={7}
            min={4}
            onChange={(event) => setForm((current) => ({ ...current, heightFeet: Number(event.target.value) }))}
            type="number"
            value={form.heightFeet}
          />
        </label>
        <label className="block">
          <span className="editorial-kicker text-white/32">Height (in)</span>
          <input
            className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
            max={11.9}
            min={0}
            onChange={(event) => setForm((current) => ({ ...current, heightInches: Number(event.target.value) }))}
            step="0.1"
            type="number"
            value={form.heightInches}
          />
        </label>
        <label className="block">
          <span className="editorial-kicker text-white/32">Chest (in)</span>
          <input
            className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
            min={24}
            onChange={(event) => setForm((current) => ({ ...current, chestIn: Number(event.target.value) }))}
            step="0.1"
            type="number"
            value={form.chestIn}
          />
        </label>
        <label className="block">
          <span className="editorial-kicker text-white/32">Waist (in)</span>
          <input
            className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
            min={18}
            onChange={(event) => setForm((current) => ({ ...current, waistIn: Number(event.target.value) }))}
            step="0.1"
            type="number"
            value={form.waistIn}
          />
        </label>
        <label className="block md:col-span-2">
          <span className="editorial-kicker text-white/32">Fit Preference</span>
          <select
            className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                fitPreference: event.target.value as FitPreference,
              }))
            }
            value={form.fitPreference}
          >
            <option value="tailored">Tailored</option>
            <option value="true-to-size">True To Size</option>
            <option value="relaxed">Relaxed</option>
          </select>
        </label>
      </div>
      {error ? <div className="text-sm text-[#ffb4ab]">{error}</div> : null}
      {message ? <div className="text-sm text-[#dac769]">{message}</div> : null}
      <button
        className="lavender-gradient inline-flex h-14 items-center justify-center gap-3 rounded-[0.3rem] px-6 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#22004a] disabled:opacity-45"
        disabled={pending}
        type="submit"
      >
        {pending ? "Saving" : "Save Profile"}
        <Icon className="h-4 w-4" name="arrowRight" />
      </button>
    </form>
  );
}
