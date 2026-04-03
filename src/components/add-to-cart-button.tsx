"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

export function AddToCartButton({
  color,
  productSlug,
  size,
}: {
  color: string;
  productSlug: string;
  size: string;
}) {
  const [pending, setPending] = useState(false);
  const [label, setLabel] = useState("Add to Bag");

  async function handleClick() {
    setPending(true);
    const response = await fetch("/api/cart/items", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        productSlug,
        quantity: 1,
        size,
        color,
      }),
    });

    setPending(false);
    setLabel(response.ok ? "Added" : "Try Again");
  }

  return (
    <button
      className="lavender-gradient flex h-16 w-full items-center justify-center gap-3 rounded-[0.3rem] font-display text-sm font-extrabold uppercase tracking-[0.28em] text-[#23004f] transition hover:brightness-110 disabled:opacity-60"
      disabled={pending}
      onClick={handleClick}
      type="button"
    >
      {label}
      <Icon className="h-4 w-4" name="arrowRight" />
    </button>
  );
}
