import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountLogoutButton } from "@/components/account-logout-button";
import { AccountProfileForm } from "@/components/account-profile-form";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerProfile, listOrders } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/account/login?next=/account");
  }

  const [profile, orders] = await Promise.all([
    getCustomerProfile(user.id),
    listOrders({ userId: user.id, limit: 12 }),
  ]);

  if (!profile) {
    redirect("/account/login?next=/account");
  }

  return (
    <main className="editorial-shell pb-24 pt-12">
      <section className="grid gap-10 lg:grid-cols-[0.48fr_0.52fr]">
        <div>
          <div className="editorial-kicker text-[#cbbeff]">Customer Account</div>
          <h1 className="mt-4 font-display text-[clamp(3.2rem,7vw,6rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
            Your <span className="lavender-text italic">profile.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-white/44">
            This account is backed by the new database and secure session layer, so your fit profile and order history
            stay tied to your login instead of a shared local cart.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              className="lavender-gradient inline-flex items-center gap-3 rounded-[0.3rem] px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.24em] text-[#23014d]"
              href="/try-on/aura-compression-set"
            >
              Open Try-On Studio
            </Link>
            <AccountLogoutButton />
          </div>
        </div>

        <div className="editorial-panel rounded-[0.45rem] p-6 md:p-8">
          <div className="editorial-kicker text-[#dac769]">Saved Fit Profile</div>
          <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
            Studio measurements
          </h2>
          <div className="mt-8">
            <AccountProfileForm profile={profile} />
          </div>
        </div>
      </section>

      <section className="mt-14 editorial-panel rounded-[0.45rem] p-6 md:p-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="editorial-kicker text-[#cbbeff]">Order History</div>
            <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
              Saved orders
            </h2>
          </div>
          <div className="text-[11px] uppercase tracking-[0.2em] text-white/25">{orders.length} recent</div>
        </div>

        <div className="mt-8 grid gap-4">
          {orders.length === 0 ? (
            <div className="rounded-[0.35rem] bg-[#141414] px-5 py-8 text-sm text-white/38">
              No orders yet. Complete checkout and your purchases will appear here.
            </div>
          ) : (
            orders.map((order) => (
              <Link
                className="flex items-center justify-between gap-4 rounded-[0.35rem] border border-white/6 bg-[#141414] px-5 py-5"
                href={`/orders/${order.id}`}
                key={order.id}
              >
                <div>
                  <div className="font-display text-sm font-extrabold uppercase tracking-[0.1em] text-white">
                    Order {order.id}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-white/30">
                    {new Date(order.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-lg font-black tracking-[-0.06em] text-white">
                    ${order.summary.total.toFixed(2)}
                  </div>
                  <div className="mt-1 text-xs uppercase tracking-[0.18em] text-[#cbbeff]">{order.status}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
