import type { CartSummary, CheckoutInput } from "@/types/store";

export function isStripeEnabled() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

function getBaseUrl(request: Request) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL ?? process.env.APP_URL;
  if (configured) {
    return configured.replace(/\/$/, "");
  }

  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

function buildCheckoutFormData(input: {
  summary: CartSummary;
  customer: CheckoutInput;
  draftId: string;
  request: Request;
}) {
  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${getBaseUrl(input.request)}/checkout/success?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${getBaseUrl(input.request)}/checkout?cancelled=1`);
  form.set("client_reference_id", input.draftId);
  form.set("customer_email", input.customer.email);
  form.set("metadata[draftId]", input.draftId);
  form.set("metadata[itemCount]", String(input.summary.itemCount));
  form.set("submit_type", "pay");

  input.summary.items.forEach((item, index) => {
    form.set(`line_items[${index}][price_data][currency]`, "usd");
    form.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(item.product.price * 100)));
    form.set(`line_items[${index}][price_data][product_data][name]`, item.product.name);
    form.set(`line_items[${index}][price_data][product_data][description]`, `${item.size} / ${item.color}`);
    form.set(`line_items[${index}][quantity]`, String(item.quantity));
  });

  if (input.summary.shipping > 0) {
    const index = input.summary.items.length;
    form.set(`line_items[${index}][price_data][currency]`, "usd");
    form.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(input.summary.shipping * 100)));
    form.set(`line_items[${index}][price_data][product_data][name]`, "Shipping");
    form.set(`line_items[${index}][quantity]`, "1");
  }

  if (input.summary.taxes > 0) {
    const index = input.summary.items.length + (input.summary.shipping > 0 ? 1 : 0);
    form.set(`line_items[${index}][price_data][currency]`, "usd");
    form.set(`line_items[${index}][price_data][unit_amount]`, String(Math.round(input.summary.taxes * 100)));
    form.set(`line_items[${index}][price_data][product_data][name]`, "Estimated tax");
    form.set(`line_items[${index}][quantity]`, "1");
  }

  return form;
}

export async function createStripeCheckoutSession(input: {
  summary: CartSummary;
  customer: CheckoutInput;
  draftId: string;
  request: Request;
}) {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Stripe is not configured");
  }

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: buildCheckoutFormData(input),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to create Stripe checkout session");
  }

  const data = (await response.json()) as { id: string; url: string };
  return data;
}

export async function fetchStripeCheckoutSession(sessionId: string) {
  const secretKey = process.env.STRIPE_SECRET_KEY;

  if (!secretKey) {
    throw new Error("Stripe is not configured");
  }

  const response = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
    headers: {
      Authorization: `Bearer ${secretKey}`,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Unable to fetch Stripe checkout session");
  }

  return (await response.json()) as {
    id: string;
    payment_status: string;
    status: string;
    url?: string;
    client_reference_id?: string;
    metadata?: Record<string, string>;
  };
}
