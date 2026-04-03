import { redirect } from "next/navigation";
import { sendOrderConfirmationEmail } from "@/lib/notifications";
import { fetchStripeCheckoutSession } from "@/lib/stripe";
import { completeCheckoutDraftByStripeSession } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;

  if (!sessionId) {
    redirect("/checkout");
  }

  const session = await fetchStripeCheckoutSession(sessionId);

  if (session.payment_status !== "paid") {
    redirect("/checkout?cancelled=1");
  }

  const order = await completeCheckoutDraftByStripeSession(session.id);
  await sendOrderConfirmationEmail(order);
  redirect(`/orders/${order.id}?access=${order.accessToken}`);
}
