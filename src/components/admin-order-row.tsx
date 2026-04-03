"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Order, OrderStatus } from "@/types/store";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string) {
  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function statusTone(status: OrderStatus) {
  if (status === "fulfilled") {
    return "text-[#dac769]";
  }

  if (status === "processing") {
    return "text-[#cbbeff]";
  }

  return "text-white";
}

function nextStatuses(status: OrderStatus): OrderStatus[] {
  if (status === "confirmed") {
    return ["processing", "fulfilled"];
  }

  if (status === "processing") {
    return ["fulfilled"];
  }

  return [];
}

export function AdminOrderRow({ order }: { order: Order }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [pending, setPending] = useState(false);

  async function handleStatusChange(nextStatus: OrderStatus) {
    setPending(true);

    const response = await fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: nextStatus }),
    });

    setPending(false);

    if (!response.ok) {
      return;
    }

    const updated = (await response.json()) as Order;
    setStatus(updated.status);
    router.refresh();
  }

  return (
    <div className="border-t border-white/6 px-5 py-5">
      <div className="grid gap-4 xl:grid-cols-[1.1fr_0.8fr_0.55fr_0.65fr_1fr] xl:items-center">
        <div className="min-w-0">
          <div className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
            {order.customer.name}
          </div>
          <div className="mt-1 truncate text-xs uppercase tracking-[0.18em] text-white/28">{order.customer.email}</div>
          <div className="mt-2 text-[11px] uppercase tracking-[0.18em] text-white/24">#{order.id}</div>
        </div>
        <div className="text-sm text-white/46">{formatDate(order.createdAt)}</div>
        <div>
          <span
            className={`rounded-full bg-[#191919] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.2em] ${statusTone(status)}`}
          >
            {status}
          </span>
        </div>
        <div className="font-display text-xl font-black tracking-[-0.06em] text-white">
          {formatCurrency(order.summary.total)}
        </div>
        <div className="flex flex-wrap items-center gap-2 xl:justify-end">
          <Link
            className="rounded-[0.3rem] border border-white/10 bg-white/4 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white"
            href={`/orders/${order.id}`}
          >
            View
          </Link>
          {nextStatuses(status).map((nextStatus) => (
            <button
              className="rounded-[0.3rem] bg-[#cbbeff] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#22004a] disabled:opacity-45"
              disabled={pending}
              key={nextStatus}
              onClick={() => handleStatusChange(nextStatus)}
              type="button"
            >
              {pending ? "Saving" : nextStatus}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
