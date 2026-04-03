"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import type { CartSummary, CheckoutResponse } from "@/types/store";
import { Icon } from "@/components/icons";

const initialForm = {
  name: "",
  email: "",
  address: "",
  city: "",
  country: "",
  postalCode: "",
};

export function CheckoutClient({ initialCart }: { initialCart: CartSummary }) {
  const router = useRouter();
  const [cart] = useState<CartSummary>(initialCart);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);

    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    const data = (await response.json()) as CheckoutResponse | { error?: string };
    setPending(false);

    if (!response.ok) {
      setError("error" in data ? (data.error ?? "Checkout failed") : "Checkout failed");
      return;
    }

    if (!("mode" in data)) {
      setError("Checkout failed");
      return;
    }

    if (data.mode === "stripe") {
      window.location.href = data.checkoutUrl;
      return;
    }

    router.push(`/orders/${data.orderId}?access=${data.accessToken}`);
  }

  return (
    <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_380px]">
      <form className="space-y-8" onSubmit={handleSubmit}>
        <div>
          <div className="editorial-kicker text-[#cbbeff]">Shipping Sequence</div>
          <h1 className="mt-4 font-display text-5xl font-black uppercase tracking-[-0.08em] text-white">
            Complete the final move.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/44">
            This checkout is wired to a real backend route. With Stripe configured it redirects into live payment,
            otherwise it completes locally and still persists the order, updates inventory, and clears the cart.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {[
            ["name", "Full Name"],
            ["email", "Email Address"],
            ["address", "Street Address"],
            ["city", "City"],
            ["country", "Country"],
            ["postalCode", "Postal Code"],
          ].map(([key, label]) => (
            <label className="block" key={key}>
              <span className="editorial-kicker text-white/30">{label}</span>
              <input
                className="mt-3 h-14 w-full border border-white/10 bg-[#171717] px-4 text-sm text-white outline-none transition focus:border-[#9d85ff]"
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    [key]: event.target.value,
                  }))
                }
                required
                type={key === "email" ? "email" : "text"}
                value={form[key as keyof typeof form]}
              />
            </label>
          ))}
        </div>
        {error ? <div className="text-sm text-[#ffb4ab]">{error}</div> : null}
        <button
          className="lavender-gradient flex h-14 items-center justify-center gap-3 rounded-[0.3rem] px-8 font-display text-xs font-extrabold uppercase tracking-[0.28em] text-[#22004a] disabled:opacity-55"
          disabled={pending || cart.items.length === 0}
          type="submit"
        >
          Confirm Order
          <Icon className="h-4 w-4" name="arrowRight" />
        </button>
      </form>
      <aside className="editorial-panel sticky top-28 h-fit rounded-[0.35rem] p-8">
        <div className="font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">Order Summary</div>
        <div className="mt-8 space-y-5">
          {cart.items.map((item) => (
            <div className="flex items-center gap-4" key={item.id}>
              <img
                alt={item.product.images[0].alt}
                className="h-20 w-20 object-cover"
                src={item.product.images[0].src}
              />
              <div className="min-w-0 flex-1">
                <div className="font-display text-xs font-extrabold uppercase tracking-[0.12em] text-white">
                  {item.product.name}
                </div>
                <div className="mt-1 text-xs text-white/36">
                  {item.quantity} x ${item.product.price.toFixed(2)}
                </div>
              </div>
              <div className="text-sm font-semibold text-white">${item.lineTotal.toFixed(2)}</div>
            </div>
          ))}
        </div>
        <div className="mt-8 space-y-4 border-t border-white/8 pt-6 text-sm">
          <div className="flex justify-between text-white/42">
            <span>Subtotal</span>
            <span className="text-white">${cart.subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-white/42">
            <span>Shipping</span>
            <span className="text-white">{cart.shipping === 0 ? "Complimentary" : `$${cart.shipping}`}</span>
          </div>
          <div className="flex justify-between text-white/42">
            <span>Taxes</span>
            <span className="text-white">${cart.taxes.toFixed(2)}</span>
          </div>
          <div className="flex justify-between pt-3 font-display text-2xl font-black tracking-[-0.06em] text-[#cbbeff]">
            <span>Total</span>
            <span>${cart.total.toFixed(2)}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
