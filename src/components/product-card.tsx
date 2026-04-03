import Link from "next/link";
import type { Product } from "@/types/store";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
    <Link className="group block" href={`/products/${product.slug}`} prefetch={priority}>
      <div className="overflow-hidden rounded-[0.35rem] bg-[#1f1f1f]">
        <div className="aspect-[3/4] overflow-hidden bg-[#1a1a1a]">
          <img
            alt={product.images[0].alt}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            src={product.images[0].src}
          />
        </div>
      </div>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div>
          <div className="editorial-kicker text-white/35">{product.eyebrow}</div>
          <h3 className="mt-2 font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
            {product.name}
          </h3>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-white/30">{product.color}</p>
        </div>
        <div className="pt-7 text-sm font-semibold text-white">${product.price}</div>
      </div>
    </Link>
  );
}
