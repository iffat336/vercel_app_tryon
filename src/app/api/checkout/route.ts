import { NextResponse } from "next/server";
import { sendOrderConfirmationEmail } from "@/lib/notifications";
import { createStripeCheckoutSession, isStripeEnabled } from "@/lib/stripe";
import {
  attachCartCookie,
  attachStripeSessionToCheckoutDraft,
  createCheckoutDraft,
  createOrder,
  getRequestStoreContext,
} from "@/lib/store";
import { parseCheckoutInput } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const customer = parseCheckoutInput(await request.json());
    const context = getRequestStoreContext(request);

    if (isStripeEnabled()) {
      const draft = await createCheckoutDraft(customer, context);
      const session = await createStripeCheckoutSession({
        summary: draft.summary,
        customer,
        draftId: draft.id,
        request,
      });
      await attachStripeSessionToCheckoutDraft(draft.id, session.id);
      const response = NextResponse.json({ mode: "stripe", checkoutUrl: session.url }, { status: 201 });
      return attachCartCookie(response, context);
    }

    const order = await createOrder(customer, {
      context,
      paymentStatus: "paid",
      paymentProvider: "local",
    });
    await sendOrderConfirmationEmail(order);
    const response = NextResponse.json(
      { mode: "local", orderId: order.id, accessToken: order.accessToken },
      { status: 201 },
    );
    return attachCartCookie(response, context);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Checkout failed" },
      { status: 400 },
    );
  }
}
