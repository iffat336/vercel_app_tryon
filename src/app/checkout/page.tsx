import { CheckoutClient } from "@/components/checkout-client";
import { getCartSummary, getServerStoreContext } from "@/lib/store";

export default async function CheckoutPage() {
  const initialCart = await getCartSummary(await getServerStoreContext());

  return (
    <main className="editorial-shell pb-24 pt-12">
      <CheckoutClient initialCart={initialCart} />
    </main>
  );
}
