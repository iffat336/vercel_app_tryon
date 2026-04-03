import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountRegisterForm } from "@/components/account-register-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountRegisterPage() {
  if (await getCurrentUser()) {
    redirect("/account");
  }

  return (
    <main className="editorial-shell pb-24 pt-12">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <section className="overflow-hidden rounded-[0.45rem] border border-[#6b1d2b] bg-[linear-gradient(135deg,#2c0e18_0%,#141414_45%,#25131a_100%)] p-8 md:p-10">
          <div className="editorial-kicker text-[#dac769]">Create Account</div>
          <h1 className="mt-4 font-display text-[clamp(3rem,7vw,5rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
            Join the <span className="lavender-text italic">studio.</span>
          </h1>
          <p className="mt-5 max-w-xl text-sm leading-8 text-white/45">
            Create a customer account to keep your orders, fit profile, and cart attached to a real login.
          </p>
          <Link
            className="mt-8 inline-flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/52"
            href="/account/login"
          >
            Already have an account? Sign in.
          </Link>
        </section>

        <section className="editorial-panel rounded-[0.45rem] p-8 md:p-10">
          <div className="editorial-kicker text-[#cbbeff]">Account Setup</div>
          <h2 className="mt-4 font-display text-3xl font-black uppercase tracking-[-0.08em] text-white">
            Start your customer profile.
          </h2>
          <div className="mt-8">
            <AccountRegisterForm nextPath="/account" />
          </div>
        </section>
      </div>
    </main>
  );
}
