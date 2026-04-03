import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductCard } from "@/components/product-card";
import { getProduct, getRelatedProducts } from "@/lib/catalog";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(product.related);
  const defaultSize = product.sizes[0] ?? "One Size";

  return (
    <main className="pb-24 pt-10">
      <section className="editorial-shell grid gap-16 lg:grid-cols-[0.6fr_0.4fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-[0.35rem] bg-[#181818]">
            <img
              alt={product.images[0].alt}
              className="aspect-[4/5] h-full w-full object-cover"
              src={product.images[0].src}
            />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            {product.images.slice(1).map((image, index) => (
              <div
                className={`overflow-hidden rounded-[0.35rem] bg-[#181818] ${index === 1 ? "md:-mt-16" : ""}`}
                key={image.src}
              >
                <img alt={image.alt} className="aspect-[4/5] h-full w-full object-cover" src={image.src} />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:sticky lg:top-28 lg:h-fit">
          <div className="editorial-kicker text-[#dac769]">{product.collection}</div>
          <h1 className="mt-4 font-display text-[clamp(3.4rem,6vw,5.2rem)] font-black uppercase leading-[0.9] tracking-[-0.09em] text-white">
            {product.shortName}
            <br />
            <span className="lavender-text">{product.name.replace(product.shortName, "").trim() || product.color}</span>
          </h1>
          <p className="mt-6 max-w-xl text-sm leading-8 text-white/44">{product.longDescription}</p>

          {product.metrics?.length ? (
            <div className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-[0.35rem] border border-white/8 bg-white/8">
              {product.metrics.map((metric) => (
                <div className="bg-[#1c1b1b] p-5" key={metric.label}>
                  <div className="editorial-kicker text-[#cbbeff]">{metric.label}</div>
                  <div className="mt-3 text-sm font-semibold text-white">{metric.value}</div>
                </div>
              ))}
            </div>
          ) : null}

          <div className="mt-10 flex flex-wrap items-end justify-between gap-8">
            <div>
              <div className="editorial-kicker text-white/28">Select Size</div>
              <div className="mt-4 flex flex-wrap gap-3">
                {product.sizes.map((size, index) => (
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-[0.3rem] border text-xs font-bold uppercase ${
                      index === 0
                        ? "border-[#9d85ff] bg-[#9d85ff]/10 text-[#cbbeff]"
                        : "border-white/15 text-white/70"
                    }`}
                    key={size}
                  >
                    {size}
                  </div>
                ))}
              </div>
            </div>
            <div className="font-display text-4xl font-black tracking-[-0.08em] text-white">
              ${product.price.toFixed(2)}
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <AddToCartButton color={product.color} productSlug={product.slug} size={defaultSize} />
            <Link
              className="inline-flex h-14 w-full items-center justify-center gap-3 rounded-[0.3rem] border border-white/10 bg-white/4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white transition hover:border-[#9d85ff] hover:text-[#cbbeff]"
              href={`/try-on/${product.slug}`}
            >
              Try This Look
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            <div className="rounded-[0.35rem] bg-[#161616] p-5">
              <div className="editorial-kicker text-white/28">Materials</div>
              <ul className="mt-4 space-y-2 text-sm leading-7 text-white/42">
                {product.materials.map((material) => (
                  <li key={material}>{material}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-[0.35rem] bg-[#161616] p-5">
              <div className="editorial-kicker text-white/28">Highlights</div>
              <ul className="mt-4 space-y-2 text-sm leading-7 text-white/42">
                {product.features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-24 bg-[#1b1b1b] py-20">
        <div className="editorial-shell">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <div className="editorial-kicker text-[#cbbeff]">Complete the Look</div>
              <h2 className="mt-4 font-display text-4xl font-black uppercase tracking-[-0.08em] text-white">
                Styled around the same series
              </h2>
            </div>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            {relatedProducts.map((related) => (
              <ProductCard key={related.slug} product={related} />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
