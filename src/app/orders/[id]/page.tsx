import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";
import { getOrderForViewer } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ access?: string }>;
}) {
  const [{ id }, { access }, user] = await Promise.all([params, searchParams, getCurrentUser()]);
  const order = await getOrderForViewer(id, {
    userId: user?.id ?? null,
    isAdmin: user?.role === "admin",
    accessToken: typeof access === "string" ? access : null,
  });

  if (!order) {
    if (!user) {
      redirect("/account/login?next=/orders");
    }

    notFound();
  }

  const statusTone =
    order.status === "fulfilled"
      ? "text-[#dac769]"
      : order.status === "processing"
        ? "text-[#cbbeff]"
        : "text-white";

  return (
    <main className="editorial-shell pb-24 pt-12">
      <div className="mx-auto max-w-4xl">
        <div className="editorial-panel rounded-[0.45rem] p-8 md:p-12">
          <div className="editorial-kicker text-[#dac769]">Order Confirmed</div>
          <h1 className="mt-4 font-display text-5xl font-black uppercase tracking-[-0.08em] text-white">
            Sequence complete.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-8 text-white/44">
            Order {order.id} was created on {new Date(order.createdAt).toLocaleString()}. The backend persisted this
            order, updated inventory, and linked it to either your account or secure guest access token.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className={`rounded-full bg-[#161616] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] ${statusTone}`}>
              Status {order.status}
            </span>
            <span className="rounded-full bg-[#161616] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">
              Payment {order.paymentStatus}
            </span>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-[1fr_340px]">
            <div className="space-y-5">
              {order.summary.items.map((item) => (
                <div className="flex gap-4 border-b border-white/6 pb-5" key={item.id}>
                  <img alt={item.product.images[0].alt} className="h-24 w-24 object-cover" src={item.product.images[0].src} />
                  <div className="flex-1">
                    <div className="font-display text-sm font-extrabold uppercase tracking-[0.12em] text-white">
                      {item.product.name}
                    </div>
                    <div className="mt-2 text-sm text-white/38">
                      {item.quantity} x {item.size} / {item.color}
                    </div>
                  </div>
                  <div className="text-sm font-semibold text-white">${item.lineTotal.toFixed(2)}</div>
                </div>
              ))}
            </div>
            <aside className="rounded-[0.35rem] bg-[#151515] p-6">
              <div className="editorial-kicker text-white/28">Customer</div>
              <div className="mt-4 space-y-2 text-sm leading-7 text-white/45">
                <div>{order.customer.name}</div>
                <div>{order.customer.email}</div>
                <div>{order.customer.address}</div>
                <div>
                  {order.customer.city}, {order.customer.country} {order.customer.postalCode}
                </div>
              </div>
              <div className="mt-8 space-y-3 border-t border-white/6 pt-6 text-sm">
                <div className="flex justify-between text-white/42">
                  <span>Subtotal</span>
                  <span className="text-white">${order.summary.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-white/42">
                  <span>Shipping</span>
                  <span className="text-white">
                    {order.summary.shipping === 0 ? "Complimentary" : `$${order.summary.shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-white/42">
                  <span>Taxes</span>
                  <span className="text-white">${order.summary.taxes.toFixed(2)}</span>
                </div>
                <div className="flex justify-between pt-2 font-display text-2xl font-black tracking-[-0.06em] text-[#cbbeff]">
                  <span>Total</span>
                  <span>${order.summary.total.toFixed(2)}</span>
                </div>
              </div>
            </aside>
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              className="lavender-gradient inline-flex items-center gap-3 rounded-[0.3rem] px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#23014d]"
              href="/shop"
            >
              Continue Shopping
              <Icon className="h-4 w-4" name="arrowRight" />
            </Link>
            <Link
              className="inline-flex items-center gap-3 rounded-[0.3rem] border border-white/10 bg-white/4 px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white"
              href={user?.role === "admin" ? "/admin" : "/account"}
            >
              {user?.role === "admin" ? "Back to Admin" : "View Account"}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
