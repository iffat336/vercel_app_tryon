import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountLoginForm } from "@/components/account-login-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  if (await getCurrentUser()) {
    redirect("/account");
  }

  const { next } = await searchParams;
  const nextPath = typeof next === "string" && next.startsWith("/") ? next : "/account";

  return (
    <main className="editorial-shell pb-24 pt-12">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="overflow-hidden rounded-[0.45rem] border border-[#6b1d2b] bg-[linear-gradient(135deg,#2c0e18_0%,#141414_45%,#25131a_100%)] p-8 md:p-10">
          <div className="editorial-kicker text-[#dac769]">Customer Access</div>
          <h1 className="mt-4 font-display text-[clamp(3rem,7vw,5rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
            Account <span className="lavender-text italic">entry.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-8 text-white/45">
            Sign in to persist your cart, revisit orders, and save your fit profile for the try-on studio.
          </p>
          <Link
            className="mt-8 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/52"
            href="/account/register"
          >
            Need an account? Register now.
          </Link>
        </section>

        <section className="editorial-panel rounded-[0.45rem] p-8 md:p-10">
          <div className="editorial-kicker text-[#cbbeff]">Session Login</div>
          <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
            Return to your account.
          </h2>
          <div className="mt-8">
            <AccountLoginForm nextPath={nextPath} />
          </div>
        </section>
      </div>
    </main>
  );
}
