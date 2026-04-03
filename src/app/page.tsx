import Link from "next/link";
import { homePanels, products, technicalPillars } from "@/data/catalog";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/product-card";

const featuredProducts = products.slice(4, 8);

export default function HomePage() {
  return (
    <main className="pb-24">
      <section className="editorial-shell grid min-h-[88vh] items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="max-w-3xl">
          <div className="editorial-kicker text-white/45">Kinetic Editorial</div>
          <h1 className="mt-8 font-display text-[clamp(3.5rem,8vw,7rem)] font-black uppercase leading-[0.9] tracking-[-0.09em] text-white">
            The future
            <br />
            <span className="lavender-text">in motion.</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-white/44">
            High-performance silhouettes crafted for the editorial edge. Where elite technicality meets the precision
            of high fashion.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              className="lavender-gradient inline-flex items-center gap-3 rounded-[0.3rem] px-7 py-4 font-display text-xs font-extrabold uppercase tracking-[0.28em] text-[#23004f]"
              href="/shop"
            >
              Shop the Collection
              <Icon className="h-4 w-4" name="arrowRight" />
            </Link>
            <Link
              className="inline-flex items-center gap-3 rounded-[0.3rem] bg-[#2a2a2a] px-7 py-4 font-display text-xs font-extrabold uppercase tracking-[0.28em] text-[#dac769]"
              href="/checkout"
            >
              Member Access
            </Link>
          </div>
        </div>
        <div className="relative overflow-hidden rounded-[0.45rem] bg-[#181818]">
          <img
            alt="Modern editorial portrait of a woman in minimalist black athletic wear performing a controlled yoga pose in a moody concrete studio"
            className="h-full min-h-[620px] w-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuDtQRyHeH2LhlBgnWgY-XetR9jpDGg87lLSKXK0T_oLOCf6P4oxlwvdvEf94EMiLC_lJsB5MK-ZLySS1drysO2exGaenhsYvmQw6LKBFY5A70rdERCPak-k6uOGWzvr8X8BIZdtAuJIypEQHSvIYMYA7M_hrwSLLQxK3hVIKLm-PfGChhviyW476zxMCvhIk6v5lnxEJr0GPbkTQ2EB2PTxgBHI8FVqOhZzgFBjbKaERXqk-dCLnUatLP_eBriRjP1r6k8NgnZ896I"
          />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.78)_90%)]" />
        </div>
      </section>

      <section className="editorial-shell py-10">
        <div className="grid gap-6 md:grid-cols-12 md:grid-rows-[340px_240px]">
          {homePanels.map((panel, index) => {
            const className =
              index === 0
                ? "md:col-span-8"
                : index === 1
                  ? "md:col-span-4"
                  : index === 2
                    ? "md:col-span-4"
                    : "md:col-span-8";

            return (
              <Link
                className={`group relative overflow-hidden rounded-[0.45rem] bg-[#1b1b1b] ${className}`}
                href={panel.href}
                key={panel.title}
              >
                <img
                  alt={panel.title}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  src={panel.image}
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.12)_0%,rgba(0,0,0,0.72)_100%)]" />
                <div className="absolute bottom-0 left-0 right-0 p-7">
                  <div className="editorial-kicker text-[#cbbeff]">{panel.subtitle}</div>
                  <div className="mt-2 font-display text-2xl font-black uppercase tracking-[-0.06em] text-white">
                    {panel.title}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mt-16 bg-[#191919] py-24">
        <div className="editorial-shell">
          <div className="mb-14 flex items-end justify-between gap-6">
            <div>
              <div className="editorial-kicker text-[#cbbeff]">Curated Selections</div>
              <h2 className="mt-4 font-display text-4xl font-black uppercase tracking-[-0.08em] text-white">
                Featured Products
              </h2>
            </div>
            <Link className="editorial-kicker text-white/34" href="/shop">
              View All
            </Link>
          </div>
          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-shell grid gap-10 py-24 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="overflow-hidden rounded-[0.35rem] bg-[#171717]">
          <img
            alt="A sharply dressed trainer in an editorial portrait"
            className="h-full min-h-[420px] w-full object-cover"
            src="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80"
          />
        </div>
        <div className="editorial-panel rounded-[0.35rem] p-10 lg:p-14">
          <div className="editorial-kicker text-[#cbbeff]">Technical Excellence</div>
          <h3 className="mt-4 font-display text-5xl font-black uppercase tracking-[-0.08em] text-white">
            Performance, staged with precision.
          </h3>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/45">
            Stitch&apos;s export was strong because it treated activewear like editorial luxury. This site keeps that same
            energy through contrast, asymmetry, tonal layering, and product-first storytelling.
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {technicalPillars.map((pillar) => (
              <div className="rounded-[0.3rem] bg-[#121212] p-5" key={pillar.title}>
                <Icon className="h-5 w-5 text-[#cbbeff]" name="spark" />
                <div className="mt-4 font-display text-sm font-extrabold uppercase tracking-[0.12em] text-white">
                  {pillar.title}
                </div>
                <p className="mt-3 text-sm leading-7 text-white/42">{pillar.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-shell pb-10">
        <div className="overflow-hidden rounded-[0.45rem] border border-[#6b1d2b] bg-[linear-gradient(135deg,#3b0d15_0%,#1f0f12_45%,#350915_100%)] px-8 py-12 md:px-16 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <div className="font-display text-4xl font-black uppercase tracking-[-0.08em] text-white md:text-5xl">
              Join the collective
            </div>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/55">
              Access limited-run drops, early collection previews, and a storefront built around the same Stitch-led
              editorial language you asked for.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <Link
                className="inline-flex items-center rounded-[0.3rem] border border-white/14 bg-white/5 px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white"
                href="/shop"
              >
                Discover More
              </Link>
              <Link
                className="lavender-gradient inline-flex items-center rounded-[0.3rem] px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#23014d]"
                href="/checkout"
              >
                Join
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
