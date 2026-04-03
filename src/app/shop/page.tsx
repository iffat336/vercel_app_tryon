import Link from "next/link";
import { getProductsByCategory } from "@/lib/catalog";
import { Icon } from "@/components/icons";

const categories = [
  ["all", "All"],
  ["apparel", "Apparel"],
  ["footwear", "Footwear"],
  ["accessories", "Accessories"],
] as const;

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category = "all" } = await searchParams;
  const products = getProductsByCategory(category);
  const featured = products[0];
  const secondary = products[1];
  const remaining = products.slice(2);

  return (
    <main className="pb-24 pt-12">
      <section className="editorial-shell">
        <header className="flex flex-col gap-8 pb-16 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="editorial-kicker text-white/45">Technical Layers</div>
            <h1 className="mt-4 font-display text-[clamp(3rem,7vw,6rem)] font-black uppercase leading-[0.9] tracking-[-0.09em] text-white">
              High
              <br />
              <span className="lavender-text italic">performance</span>
              <br />
              apparel
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-8 text-white/44">
              Technical pieces engineered for the modern athlete. Precision in every fiber, with the same outclass
              Stitch mood translated into a full shopping experience.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {categories.map(([value, label]) => (
              <Link
                className={`rounded-full px-5 py-3 font-display text-[11px] font-extrabold uppercase tracking-[0.24em] transition ${
                  category === value
                    ? "bg-[#cbbeff] text-[#25024c]"
                    : "bg-[#1c1b1b] text-white/55 hover:text-white"
                }`}
                href={value === "all" ? "/shop" : `/shop?category=${value}`}
                key={value}
              >
                {label}
              </Link>
            ))}
          </div>
        </header>
        {featured ? (
          <div className="grid gap-6 md:grid-cols-12">
            <Link
              className="group relative overflow-hidden rounded-[0.45rem] bg-[#181818] md:col-span-8"
              href={`/products/${featured.slug}`}
            >
              <img
                alt={featured.images[0].alt}
                className="h-full min-h-[520px] w-full object-cover transition duration-700 group-hover:scale-105"
                src={featured.images[0].src}
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.72)_92%)]" />
              <div className="absolute bottom-0 left-0 right-0 flex flex-wrap items-end justify-between gap-6 p-8">
                <div>
                  <div className="editorial-kicker text-[#dac769]">{featured.badge ?? featured.collection}</div>
                  <div className="mt-3 font-display text-4xl font-black uppercase tracking-[-0.07em] text-white">
                    {featured.name}
                  </div>
                  <div className="mt-2 text-[11px] uppercase tracking-[0.24em] text-white/50">{featured.eyebrow}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl font-black text-white">${featured.price.toFixed(2)}</div>
                </div>
              </div>
            </Link>
            {secondary ? (
              <Link
                className="group editorial-panel overflow-hidden rounded-[0.45rem] md:col-span-4"
                href={`/products/${secondary.slug}`}
              >
                <div className="overflow-hidden">
                  <img
                    alt={secondary.images[0].alt}
                    className="h-[360px] w-full object-cover transition duration-700 group-hover:scale-105"
                    src={secondary.images[0].src}
                  />
                </div>
                <div className="p-6">
                  <div className="editorial-kicker text-white/35">{secondary.eyebrow}</div>
                  <div className="mt-3 flex items-start justify-between gap-4">
                    <div className="font-display text-2xl font-black uppercase tracking-[-0.06em] text-white">
                      {secondary.name}
                    </div>
                    <div className="font-display text-xl font-black text-[#cbbeff]">${secondary.price}</div>
                  </div>
                  <p className="mt-4 text-sm leading-7 text-white/42">{secondary.description}</p>
                </div>
              </Link>
            ) : null}
          </div>
        ) : null}
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3" id="collections">
          {remaining.map((product) => (
            <Link
              className="group editorial-panel overflow-hidden rounded-[0.45rem]"
              href={`/products/${product.slug}`}
              key={product.slug}
            >
              <div className="overflow-hidden">
                <img
                  alt={product.images[0].alt}
                  className="aspect-[4/5] h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  src={product.images[0].src}
                />
              </div>
              <div className="p-6">
                <div className="editorial-kicker text-white/35">{product.collection}</div>
                <div className="mt-3 flex items-start justify-between gap-4">
                  <div>
                    <div className="font-display text-xl font-black uppercase tracking-[-0.06em] text-white">
                      {product.name}
                    </div>
                    <div className="mt-2 text-[11px] uppercase tracking-[0.22em] text-white/40">
                      {product.color}
                    </div>
                  </div>
                  <div className="font-semibold text-white">${product.price}</div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        <div className="mt-16 flex justify-center">
          <Link
            className="inline-flex items-center gap-3 rounded-[0.3rem] border border-white/10 bg-white/4 px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white"
            href="/cart"
          >
            Explore the Bag
            <Icon className="h-4 w-4" name="arrowRight" />
          </Link>
        </div>
      </section>
    </main>
  );
}
