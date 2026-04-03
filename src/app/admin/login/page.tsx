import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin-login-form";
import { isAdminAuthenticated } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await isAdminAuthenticated()) {
    redirect("/admin");
  }

  const { next } = await searchParams;
  const nextPath = typeof next === "string" && next.startsWith("/") ? next : "/admin";

  return (
    <main className="editorial-shell pb-24 pt-12">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="overflow-hidden rounded-[0.45rem] border border-[#6b1d2b] bg-[linear-gradient(135deg,#2c0e18_0%,#141414_45%,#25131a_100%)] p-8 md:p-10">
          <div className="editorial-kicker text-[#dac769]">Admin Access</div>
          <h1 className="mt-4 font-display text-[clamp(3rem,7vw,5rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
            Secure <span className="lavender-text italic">entry.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-8 text-white/45">
            This panel now requires an authenticated admin session. The storefront stays public, while admin pages and
            management endpoints are gated behind login.
          </p>
          <div className="mt-8 rounded-[0.35rem] bg-black/25 p-5 text-sm leading-7 text-white/42">
            Default local credentials:
            <div className="mt-3 font-display text-xs font-extrabold uppercase tracking-[0.18em] text-white">
              Username: admin
            </div>
            <div className="mt-2 font-display text-xs font-extrabold uppercase tracking-[0.18em] text-white">
              Password: kinetic-admin
            </div>
          </div>
        </section>

        <section className="editorial-panel rounded-[0.45rem] p-8 md:p-10">
          <div className="editorial-kicker text-[#cbbeff]">Session Login</div>
          <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
            Authenticate to continue.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-white/42">
            Use the local admin credentials below, or replace them later with environment variables for a private setup.
          </p>
          <div className="mt-8">
            <AdminLoginForm nextPath={nextPath} />
          </div>
        </section>
      </div>
    </main>
  );
}
