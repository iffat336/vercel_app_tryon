"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { InventoryRecord, ProductCategory } from "@/types/store";
import { Icon } from "@/components/icons";

type InventoryManagerItem = InventoryRecord & {
  productName: string;
  category: ProductCategory;
};

function stockTone(stock: number) {
  if (stock <= 2) {
    return "text-[#ffb4ab]";
  }

  if (stock <= 5) {
    return "text-[#dac769]";
  }

  return "text-[#cbbeff]";
}

export function AdminInventoryManager({ items }: { items: InventoryManagerItem[] }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<string, number>>(
    Object.fromEntries(items.map((item) => [item.productSlug, item.stock])),
  );
  const [pendingSlug, setPendingSlug] = useState<string | null>(null);

  const sortedItems = useMemo(
    () => [...items].sort((left, right) => left.stock - right.stock || left.productName.localeCompare(right.productName)),
    [items],
  );

  function updateDraft(productSlug: string, nextValue: number) {
    setDrafts((current) => ({
      ...current,
      [productSlug]: Math.max(0, nextValue),
    }));
  }

  async function save(productSlug: string) {
    setPendingSlug(productSlug);

    const response = await fetch(`/api/inventory/${productSlug}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ stock: drafts[productSlug] ?? 0 }),
    });

    setPendingSlug(null);

    if (!response.ok) {
      return;
    }

    router.refresh();
  }

  return (
    <div className="editorial-panel rounded-[0.45rem] p-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="editorial-kicker text-[#dac769]">Inventory Editing</div>
          <h3 className="mt-3 font-display text-2xl font-black uppercase tracking-[-0.08em] text-white">
            Live stock control
          </h3>
        </div>
        <div className="text-[11px] uppercase tracking-[0.2em] text-white/25">{sortedItems.length} products</div>
      </div>

      <div className="mt-6 max-h-[34rem] space-y-4 overflow-y-auto pr-1">
        {sortedItems.map((item) => {
          const draft = drafts[item.productSlug] ?? item.stock;
          const changed = draft !== item.stock;
          const pending = pendingSlug === item.productSlug;

          return (
            <div
              className="rounded-[0.35rem] border border-white/6 bg-[#121212] p-4"
              key={item.productSlug}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
                    {item.productName}
                  </div>
                  <div className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/26">
                    {item.category} / {item.productSlug}
                  </div>
                </div>
                <div className={`font-display text-2xl font-black tracking-[-0.06em] ${stockTone(draft)}`}>
                  {String(draft).padStart(2, "0")}
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button
                  className="flex h-11 w-11 items-center justify-center rounded-[0.3rem] border border-white/10 bg-white/4 text-white disabled:opacity-35"
                  disabled={pending}
                  onClick={() => updateDraft(item.productSlug, draft - 1)}
                  type="button"
                >
                  <Icon className="h-4 w-4" name="minus" />
                </button>
                <input
                  className="h-11 w-24 rounded-[0.3rem] border border-white/10 bg-[#181818] px-3 text-center text-sm text-white outline-none"
                  min={0}
                  onChange={(event) => updateDraft(item.productSlug, Number(event.target.value || 0))}
                  type="number"
                  value={draft}
                />
                <button
                  className="flex h-11 w-11 items-center justify-center rounded-[0.3rem] border border-white/10 bg-white/4 text-white disabled:opacity-35"
                  disabled={pending}
                  onClick={() => updateDraft(item.productSlug, draft + 1)}
                  type="button"
                >
                  <Icon className="h-4 w-4" name="plus" />
                </button>
                <button
                  className="lavender-gradient ml-auto inline-flex h-11 items-center justify-center rounded-[0.3rem] px-5 font-display text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#22004a] disabled:opacity-35"
                  disabled={pending || !changed}
                  onClick={() => save(item.productSlug)}
                  type="button"
                >
                  {pending ? "Saving" : "Save Stock"}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
