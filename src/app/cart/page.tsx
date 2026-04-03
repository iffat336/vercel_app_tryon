import { CartClient } from "@/components/cart-client";
import { getProduct } from "@/lib/catalog";
import { getCartSummary, getServerStoreContext } from "@/lib/store";

export default async function CartPage() {
  const upsells = ["tech-grip-socks", "kinetic-headband", "ion-steel-bottle"]
    .map((slug) => getProduct(slug))
    .filter(Boolean);
  const initialCart = await getCartSummary(await getServerStoreContext());

  return (
    <main className="editorial-shell pb-24 pt-12">
      <header className="mb-14 max-w-3xl">
        <div className="editorial-kicker text-[#cbbeff]">Cart Review</div>
        <h1 className="mt-4 font-display text-[clamp(3.5rem,7vw,6rem)] font-black uppercase leading-[0.92] tracking-[-0.09em] text-white">
          Your <span className="lavender-text italic">arsenal.</span>
        </h1>
        <p className="mt-4 text-sm leading-8 text-white/44">
          Review your high-performance selections before proceeding to the final sequence.
        </p>
      </header>
      <CartClient initialCart={initialCart} upsells={upsells} />
    </main>
  );
}
