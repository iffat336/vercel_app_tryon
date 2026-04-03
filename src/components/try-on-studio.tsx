"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icons";
import { TryOnAvatar } from "@/components/try-on-avatar";
import { TryOnPhotoPreview } from "@/components/try-on-photo-preview";
import { cmToFeetAndInches, cmToInches, feetAndInchesToCm, inchesToCm } from "@/lib/units";
import type { BodyProfile, Product, TryOnResponse } from "@/types/store";

const defaultProfile: BodyProfile = {
  heightCm: 172,
  chestCm: 96,
  waistCm: 80,
  fitPreference: "true-to-size",
};
const defaultHeight = cmToFeetAndInches(defaultProfile.heightCm);

export function TryOnStudio({
  initialResult,
  product,
}: {
  initialResult: TryOnResponse;
  product: Product;
}) {
  const initialHeight = cmToFeetAndInches(initialResult.profile.heightCm);
  const [profile, setProfile] = useState({
    heightFeet: initialHeight.feet,
    heightInches: initialHeight.inches,
    chestIn: cmToInches(initialResult.profile.chestCm),
    waistIn: cmToInches(initialResult.profile.waistCm ?? defaultProfile.waistCm ?? 80),
    fitPreference: initialResult.profile.fitPreference,
  });
  const [result, setResult] = useState<TryOnResponse>(initialResult);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  async function compressImage(file: File) {
    const bitmapUrl = URL.createObjectURL(file);

    try {
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error("Unable to load image"));
        element.src = bitmapUrl;
      });

      const maxDimension = 900;
      const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to prepare image");
      }

      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.86);
    } finally {
      URL.revokeObjectURL(bitmapUrl);
    }
  }

  async function handlePhotoChange(file: File | null) {
    if (!file) {
      setPhotoDataUrl(undefined);
      return;
    }

    try {
      const dataUrl = await compressImage(file);
      setPhotoDataUrl(dataUrl);
    } catch {
      setError("Unable to process photo");
    }
  }

  async function generatePreview() {
    setPending(true);
    setError(null);

    const response = await fetch("/api/try-on", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productSlug: product.slug,
        heightCm: feetAndInchesToCm(profile.heightFeet, profile.heightInches),
        chestCm: inchesToCm(profile.chestIn),
        waistCm: inchesToCm(profile.waistIn),
        fitPreference: profile.fitPreference,
        photoDataUrl,
      }),
    });

    setPending(false);

    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Unable to generate preview");
      return;
    }

    setResult((await response.json()) as TryOnResponse);
  }

  return (
    <main className="editorial-shell pb-24 pt-12">
      <section className="grid gap-10 lg:grid-cols-[0.48fr_0.52fr]">
        <div className="editorial-panel rounded-[0.45rem] p-6 md:p-8">
          <div className="editorial-kicker text-[#cbbeff]">Avatar Try-On</div>
          <h1 className="mt-4 font-display text-[clamp(3rem,6vw,5.2rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
            Fit <span className="lavender-text italic">studio.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/44">
            This try-on studio uses your body inputs to stage a customer avatar, recommend a likely size, and, when an
            AI provider is configured, generate a more realistic photo-based virtual try-on from your upload.
          </p>

          <div className="mt-8 overflow-hidden rounded-[0.35rem] bg-[#161616]">
            <img alt={product.images[0].alt} className="aspect-[16/10] h-full w-full object-cover" src={product.images[0].src} />
          </div>

          <div className="mt-6">
            <div className="editorial-kicker text-[#dac769]">{product.collection}</div>
            <div className="mt-3 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
              {product.name}
            </div>
            <div className="mt-2 text-sm leading-7 text-white/44">{product.description}</div>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="editorial-kicker text-white/32">Height (ft)</span>
              <input
                className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
                min={4}
                max={7}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    heightFeet: Number(event.target.value || defaultHeight.feet),
                  }))
                }
                type="number"
                value={profile.heightFeet}
              />
            </label>
            <label className="block">
              <span className="editorial-kicker text-white/32">Height (in)</span>
              <input
                className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
                min={0}
                max={11.9}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    heightInches: Number(event.target.value || 0),
                  }))
                }
                step="0.1"
                type="number"
                value={profile.heightInches}
              />
            </label>
            <label className="block">
              <span className="editorial-kicker text-white/32">Chest (in)</span>
              <input
                className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
                min={24}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    chestIn: Number(event.target.value || cmToInches(defaultProfile.chestCm)),
                  }))
                }
                step="0.1"
                type="number"
                value={profile.chestIn}
              />
            </label>
            <label className="block">
              <span className="editorial-kicker text-white/32">Waist (in)</span>
              <input
                className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
                min={18}
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    waistIn: Number(event.target.value || 0),
                  }))
                }
                step="0.1"
                type="number"
                value={profile.waistIn}
              />
            </label>
            <label className="block md:col-span-2">
              <span className="editorial-kicker text-white/32">Fit Preference</span>
              <select
                className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
                onChange={(event) =>
                  setProfile((current) => ({
                    ...current,
                    fitPreference: event.target.value as BodyProfile["fitPreference"],
                  }))
                }
                value={profile.fitPreference}
              >
                <option value="tailored">Tailored</option>
                <option value="true-to-size">True To Size</option>
                <option value="relaxed">Relaxed</option>
              </select>
            </label>
          </div>

          <div className="mt-5 rounded-[0.35rem] bg-[#151515] p-5">
            <div className="editorial-kicker text-white/30">Upload Photo</div>
            <p className="mt-3 text-sm leading-7 text-white/42">
              Add a front-facing or full-standing photo for a more realistic staged preview. The image stays in this
              local session and is only used to generate the try-on overlay.
            </p>
            <input
              accept="image/*"
              className="mt-4 block w-full text-sm text-white/60 file:mr-4 file:rounded-[0.3rem] file:border-0 file:bg-[#cbbeff] file:px-4 file:py-3 file:font-display file:text-[11px] file:font-extrabold file:uppercase file:tracking-[0.18em] file:text-[#22004a]"
              onChange={(event) => {
                const file = event.target.files?.[0] ?? null;
                void handlePhotoChange(file);
              }}
              type="file"
            />
          </div>

          {error ? <div className="mt-5 text-sm text-[#ffb4ab]">{error}</div> : null}

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              className="lavender-gradient inline-flex h-14 items-center justify-center gap-3 rounded-[0.3rem] px-6 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#22004a] disabled:opacity-45"
              disabled={pending}
              onClick={generatePreview}
              type="button"
            >
              {pending ? "Generating" : "Generate Preview"}
              <Icon className="h-4 w-4" name="arrowRight" />
            </button>
            <Link
              className="inline-flex h-14 items-center justify-center rounded-[0.3rem] border border-white/10 bg-white/4 px-6 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white"
              href={`/products/${product.slug}`}
            >
              Back to Product
            </Link>
          </div>
        </div>

        <div className="space-y-8">
          <div className="overflow-hidden rounded-[0.45rem] border border-[#6b1d2b] bg-[linear-gradient(135deg,#21111f_0%,#131313_46%,#23112c_100%)] p-6 md:p-8">
            <div className="editorial-kicker text-[#dac769]">Preview Avatar</div>
            <div className="mt-5 rounded-[0.35rem] bg-[#111111] p-5">
              <TryOnAvatar
                accent={result.recommendation.avatar.accent}
                avatar={result.recommendation.avatar}
                productLabel={result.product.name}
              />
            </div>
            <div className="mt-5 text-center text-xs uppercase tracking-[0.22em] text-white/26">
              {result.product.shortName} staged on your generated silhouette
            </div>
          </div>

          <div className="overflow-hidden rounded-[0.45rem] border border-white/8 bg-[#141414] p-6 md:p-8">
            <div className="editorial-kicker text-[#dac769]">Photo Upload Try-On</div>
            <div className="mt-4 font-display text-2xl font-black uppercase tracking-[-0.08em] text-white">
              Customer photo preview
            </div>
            <div className="mt-4">
              <TryOnPhotoPreview
                accent={result.recommendation.avatar.accent}
                avatar={result.recommendation.avatar}
                image={result.product.image}
                overlay={result.photoOverlay}
                photoDataUrl={photoDataUrl}
              />
            </div>
          </div>

          <div className="overflow-hidden rounded-[0.45rem] border border-white/8 bg-[#141414] p-6 md:p-8">
            <div className="editorial-kicker text-[#dac769]">AI Virtual Try-On</div>
            <div className="mt-4 font-display text-2xl font-black uppercase tracking-[-0.08em] text-white">
              Production provider output
            </div>
            {result.aiPreview?.imageUrl ? (
              <div className="mt-5 space-y-4">
                <div className="overflow-hidden rounded-[0.35rem] bg-[#111111]">
                  <img alt={`${result.product.name} AI try-on preview`} className="w-full object-cover" src={result.aiPreview.imageUrl} />
                </div>
                <div className="text-sm leading-7 text-white/42">{result.aiPreview.note}</div>
              </div>
            ) : (
              <div className="mt-5 rounded-[0.35rem] bg-[#111111] p-5 text-sm leading-7 text-white/42">
                Upload a photo to use the local preview now. If an AI provider key is configured, this panel upgrades
                into a generated virtual try-on automatically.
              </div>
            )}
          </div>

          <div className="editorial-panel rounded-[0.45rem] p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="editorial-kicker text-[#cbbeff]">Recommendation</div>
                <div className="mt-3 font-display text-4xl font-black uppercase tracking-[-0.08em] text-white">
                  Size {result.recommendation.recommendedSize}
                </div>
              </div>
              <div className="rounded-full bg-[#161616] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-white/74">
                Confidence {result.recommendation.confidence}
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[0.35rem] bg-[#151515] p-5">
                <div className="editorial-kicker text-white/30">How It Fits</div>
                <p className="mt-4 text-sm leading-7 text-white/44">{result.recommendation.fitSummary}</p>
              </div>
              <div className="rounded-[0.35rem] bg-[#151515] p-5">
                <div className="editorial-kicker text-white/30">How It Looks</div>
                <p className="mt-4 text-sm leading-7 text-white/44">{result.recommendation.silhouette}</p>
              </div>
            </div>

            <div className="mt-4 rounded-[0.35rem] bg-[#151515] p-5">
              <div className="editorial-kicker text-white/30">Styling Note</div>
              <p className="mt-4 text-sm leading-7 text-white/44">{result.recommendation.stylingNote}</p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/6 pt-6">
              <div>
                <div className="editorial-kicker text-white/28">Available Sizes</div>
                <div className="mt-3 flex flex-wrap gap-3">
                  {result.product.sizes.map((size) => (
                    <div
                      className={`flex h-11 min-w-11 items-center justify-center rounded-[0.3rem] border px-3 text-xs font-bold uppercase ${
                        size === result.recommendation.recommendedSize
                          ? "border-[#9d85ff] bg-[#9d85ff]/10 text-[#cbbeff]"
                          : "border-white/15 text-white/65"
                      }`}
                      key={size}
                    >
                      {size}
                    </div>
                  ))}
                </div>
              </div>
              <div className="text-right">
                <div className="font-display text-3xl font-black tracking-[-0.08em] text-white">
                  ${result.product.price.toFixed(2)}
                </div>
                <div className="mt-1 text-xs uppercase tracking-[0.22em] text-white/24">{result.product.color}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
