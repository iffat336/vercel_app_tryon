import Link from "next/link";
import { redirect } from "next/navigation";
import { productsBySlug } from "@/data/catalog";
import { AdminLogoutButton } from "@/components/admin-logout-button";
import { AdminInventoryManager } from "@/components/admin-inventory-manager";
import { AdminOrderRow } from "@/components/admin-order-row";
import { Icon } from "@/components/icons";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { getAdminOverview, getInventoryRecords, getNewsletterSignups } from "@/lib/store";

export const dynamic = "force-dynamic";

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

export default async function AdminPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login?next=/admin");
  }

  const [overview, inventory, newsletter] = await Promise.all([
    getAdminOverview(),
    getInventoryRecords(),
    getNewsletterSignups(5),
  ]);

  const inventoryItems = inventory.map((record) => ({
    ...record,
    productName: productsBySlug[record.productSlug]?.name ?? record.productSlug,
    category: productsBySlug[record.productSlug]?.category ?? "apparel",
  }));

  return (
    <main className="editorial-shell pb-24 pt-12">
      <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <div className="editorial-kicker text-[#cbbeff]">Operations Dashboard</div>
          <h1 className="mt-4 font-display text-[clamp(3.2rem,7vw,6rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
            Admin <span className="lavender-text italic">command.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/44">
            A live control surface for the Kinetic storefront. This panel reads the same SQLite-backed order,
            inventory, subscriber, and account data that powers the checkout flow and backend routes.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              className="lavender-gradient inline-flex items-center gap-3 rounded-[0.3rem] px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#23014d]"
              href="/api/admin/overview"
            >
              View Admin JSON
              <Icon className="h-4 w-4" name="arrowRight" />
            </Link>
            <Link
              className="inline-flex items-center gap-3 rounded-[0.3rem] border border-white/10 bg-white/4 px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-white"
              href="/api/orders"
            >
              Orders API
            </Link>
            <AdminLogoutButton />
          </div>
        </div>
        <div className="editorial-panel grid gap-4 rounded-[0.45rem] p-5 sm:grid-cols-2">
          {[
            {
              label: "Revenue",
              value: formatCurrency(overview.revenue),
              note: `${overview.orderCount} recorded orders`,
            },
            {
              label: "Average Order",
              value: formatCurrency(overview.averageOrderValue),
              note: `${overview.unitsSold} units moved`,
            },
            {
              label: "Subscribers",
              value: String(overview.newsletterSubscribers).padStart(2, "0"),
              note: "newsletter audience",
            },
            {
              label: "Low Stock Alerts",
              value: String(overview.lowStock.length).padStart(2, "0"),
              note: "products under threshold",
            },
          ].map((item) => (
            <div className="rounded-[0.35rem] bg-[#121212] p-5" key={item.label}>
              <div className="editorial-kicker text-white/28">{item.label}</div>
              <div className="mt-4 font-display text-4xl font-black uppercase tracking-[-0.08em] text-white">
                {item.value}
              </div>
              <div className="mt-3 text-xs uppercase tracking-[0.2em] text-white/28">{item.note}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-8 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="editorial-panel rounded-[0.45rem] p-6 md:p-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <div className="editorial-kicker text-[#cbbeff]">Recent Orders</div>
              <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
                Order activity
              </h2>
            </div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-white/25">
              {overview.recentOrders.length} most recent
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-[0.35rem] border border-white/6">
            <div className="hidden grid-cols-[1.1fr_0.8fr_0.55fr_0.65fr_1fr] bg-[#111111] px-5 py-4 text-[11px] font-bold uppercase tracking-[0.22em] text-white/28 xl:grid">
              <div>Customer</div>
              <div>Placed</div>
              <div>Status</div>
              <div>Total</div>
              <div className="text-right">Actions</div>
            </div>
            {overview.recentOrders.length === 0 ? (
              <div className="px-5 py-8 text-sm text-white/35">No orders yet. Complete a checkout to populate this panel.</div>
            ) : (
              overview.recentOrders.map((order) => <AdminOrderRow key={order.id} order={order} />)
            )}
          </div>
        </div>

        <div className="space-y-8">
          <AdminInventoryManager items={inventoryItems} />

          <div className="editorial-panel rounded-[0.45rem] p-6">
            <div className="editorial-kicker text-[#cbbeff]">Top Products</div>
            <div className="mt-6 space-y-4">
              {overview.topProducts.length === 0 ? (
                <div className="text-sm text-white/35">Top products will appear after your first order.</div>
              ) : (
                overview.topProducts.map((product) => (
                  <div className="flex items-center justify-between gap-4 border-b border-white/6 pb-4" key={product.productSlug}>
                    <div>
                      <div className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
                        {product.productName}
                      </div>
                      <div className="mt-1 text-xs uppercase tracking-[0.18em] text-white/28">
                        {product.quantitySold} sold
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-display text-lg font-black tracking-[-0.06em] text-white">
                        {formatCurrency(product.revenue)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="editorial-panel rounded-[0.45rem] p-6">
          <div className="editorial-kicker text-[#cbbeff]">Subscriber Feed</div>
          <h3 className="mt-3 font-display text-2xl font-black uppercase tracking-[-0.08em] text-white">
            Newsletter
          </h3>
          <div className="mt-6 space-y-4">
            {newsletter.length === 0 ? (
              <div className="text-sm text-white/35">No subscribers yet.</div>
            ) : (
              newsletter.map((signup) => (
                <div className="border-b border-white/6 pb-4" key={signup.email}>
                  <div className="font-display text-sm font-extrabold uppercase tracking-[0.08em] text-white">
                    {signup.email}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-white/28">
                    Joined {formatDate(signup.createdAt)}
                  </div>
                </div>
              ))
            )}
          </div>
          <Link className="mt-6 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/36" href="/api/newsletter">
            Open Newsletter API
            <Icon className="h-4 w-4" name="arrowRight" />
          </Link>
        </div>

        <div className="overflow-hidden rounded-[0.45rem] border border-[#6b1d2b] bg-[linear-gradient(135deg,#2f1020_0%,#141414_46%,#23131a_100%)] p-6 md:p-8">
          <div className="editorial-kicker text-[#dac769]">Quick Access</div>
          <h3 className="mt-3 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
            Live backend routes
          </h3>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/45">
            Every panel here is backed by the same production-oriented APIs. Use these entry points to inspect orders,
            inventory, products, and admin metrics directly while you review the storefront.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {[
              { href: "/api/admin/overview", label: "Admin Overview" },
              { href: "/api/orders", label: "Orders" },
              { href: "/api/inventory", label: "Inventory" },
              { href: "/api/products?include=meta&limit=6", label: "Product Meta" },
            ].map((link) => (
              <Link
                className="group flex items-center justify-between rounded-[0.35rem] border border-white/8 bg-black/20 px-5 py-4"
                href={link.href}
                key={link.href}
              >
                <span className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-white">
                  {link.label}
                </span>
                <Icon className="h-4 w-4 text-[#cbbeff] transition group-hover:translate-x-1" name="arrowRight" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
