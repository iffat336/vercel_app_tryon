"use client";

import Link from "next/link";
import { useState } from "react";
import type { CartSummary, Product } from "@/types/store";
import { Icon } from "@/components/icons";

export function CartClient({
  initialCart,
  upsells,
}: {
  initialCart: CartSummary;
  upsells: Product[];
}) {
  const [cart, setCart] = useState<CartSummary>(initialCart);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function refresh(signal?: AbortSignal) {
    const response = await fetch("/api/cart", { cache: "no-store", signal });

    if (signal?.aborted) {
      return;
    }

    const data = (await response.json()) as CartSummary;
    setCart(data);
  }

  async function updateQuantity(itemId: string, quantity: number) {
    setPendingId(itemId);
    await fetch(`/api/cart/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    setPendingId(null);
    void refresh();
  }

  async function remove(itemId: string) {
    setPendingId(itemId);
    await fetch(`/api/cart/items/${itemId}`, {
      method: "DELETE",
    });
    setPendingId(null);
    void refresh();
  }

  return (
    <div className="grid gap-16 lg:grid-cols-[minmax(0,1.1fr)_380px]">
      <div className="space-y-10">
        {cart.items.length === 0 ? (
          <div className="editorial-panel rounded-[0.35rem] p-10">
            <div className="editorial-kicker text-[#cbbeff]">Cart Empty</div>
            <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-[-0.06em]">
              Start building your arsenal.
            </h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-white/48">
              The cart is backed by a real API now, so once you add pieces from the product pages they will show up here
              with live totals.
            </p>
            <Link
              className="mt-8 inline-flex items-center gap-3 rounded-[0.3rem] bg-[#cbbeff] px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.26em] text-[#24014d]"
              href="/shop"
            >
              Shop Collection
              <Icon className="h-4 w-4" name="arrowRight" />
            </Link>
          </div>
        ) : (
          cart.items.map((item) => (
            <article
              className="editorial-panel grid gap-6 rounded-[0.35rem] p-6 md:grid-cols-[160px_minmax(0,1fr)]"
              key={item.id}
            >
              <div className="overflow-hidden rounded-[0.25rem] bg-[#151515]">
                <img
                  alt={item.product.images[0].alt}
                  className="aspect-square h-full w-full object-cover grayscale transition duration-500 hover:grayscale-0"
                  src={item.product.images[0].src}
                />
              </div>
              <div className="flex flex-col justify-between gap-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="editorial-kicker text-[#cbbeff]">{item.product.eyebrow}</div>
                    <h3 className="mt-3 font-display text-3xl font-black uppercase tracking-[-0.06em] text-white">
                      {item.product.name}
                    </h3>
                    <p className="mt-2 text-sm text-white/42">Size {item.size} / {item.color}</p>
                  </div>
                  <div className="font-display text-2xl font-black">${item.lineTotal.toFixed(2)}</div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3 bg-[#0f0f0f] px-3 py-2">
                    <button
                      className="text-white/55 transition hover:text-[#cbbeff]"
                      disabled={pendingId === item.id}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      type="button"
                    >
                      <Icon className="h-3.5 w-3.5" name="minus" />
                    </button>
                    <span className="font-display text-sm font-bold uppercase tracking-[0.3em]">
                      {String(item.quantity).padStart(2, "0")}
                    </span>
                    <button
                      className="text-white/55 transition hover:text-[#cbbeff]"
                      disabled={pendingId === item.id}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      type="button"
                    >
                      <Icon className="h-3.5 w-3.5" name="plus" />
                    </button>
                  </div>
                  <button
                    className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.24em] text-white/38 transition hover:text-[#ffb4ab]"
                    disabled={pendingId === item.id}
                    onClick={() => remove(item.id)}
                    type="button"
                  >
                    <Icon className="h-3.5 w-3.5" name="trash" />
                    Remove
                  </button>
                </div>
              </div>
            </article>
          ))
        )}
        <section className="pt-6">
          <div className="mb-6 flex items-center gap-5">
            <h3 className="font-display text-lg font-black uppercase tracking-[0.18em]">Complete the Look</h3>
            <div className="h-px flex-1 bg-white/8" />
          </div>
          <div className="grid gap-5 sm:grid-cols-3">
            {upsells.map((product) => (
              <Link className="group block" href={`/products/${product.slug}`} key={product.slug}>
                <div className="overflow-hidden bg-[#171717]">
                  <img
                    alt={product.images[0].alt}
                    className="aspect-square h-full w-full object-cover opacity-72 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
                    src={product.images[0].src}
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h4 className="font-display text-xs font-extrabold uppercase tracking-[0.16em]">{product.name}</h4>
                    <div className="mt-1 text-xs text-[#cbbeff]">${product.price.toFixed(2)}</div>
                  </div>
                  <Icon className="mt-1 h-4 w-4 text-white/45" name="plus" />
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <aside className="editorial-panel sticky top-28 h-fit rounded-[0.35rem] p-8">
        <div className="font-display text-4xl font-black uppercase tracking-[-0.08em] text-white">Summary</div>
        <dl className="mt-10 space-y-6 text-sm text-white/42">
          <div className="flex items-center justify-between">
            <dt className="editorial-kicker text-white/28">Subtotal</dt>
            <dd className="font-semibold text-white">${cart.subtotal.toFixed(2)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="editorial-kicker text-white/28">Shipping</dt>
            <dd className="font-semibold text-[#dac769]">
              {cart.shipping === 0 ? "Complimentary" : `$${cart.shipping.toFixed(2)}`}
            </dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="editorial-kicker text-white/28">Taxes</dt>
            <dd className="font-semibold text-white">${cart.taxes.toFixed(2)}</dd>
          </div>
        </dl>
        <div className="mt-10 flex items-end justify-between border-t border-white/8 pt-8">
          <div>
            <div className="editorial-kicker text-white/25">Total</div>
            <div className="mt-2 text-xs uppercase tracking-[0.22em] text-white/24">Estimated in USD</div>
          </div>
          <div className="font-display text-4xl font-black tracking-[-0.08em] text-[#cbbeff]">
            ${cart.total.toFixed(2)}
          </div>
        </div>
        <Link
          className="lavender-gradient mt-10 flex h-14 items-center justify-center gap-3 rounded-[0.3rem] font-display text-xs font-extrabold uppercase tracking-[0.28em] text-[#21004a]"
          href="/checkout"
        >
          Proceed to Checkout
          <Icon className="h-4 w-4" name="arrowRight" />
        </Link>
        <div className="mt-7 space-y-3 text-[11px] uppercase tracking-[0.2em] text-white/25">
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4" name="lock" />
            Secured by Kinetic cloud architecture.
          </div>
          <div>Global express delivery in 3-5 business days.</div>
        </div>
      </aside>
    </div>
  );
}
