import type { AuthUser, Order } from "@/types/store";
import { recordEmailDelivery } from "@/lib/store";

type EmailInput = {
  to: string;
  subject: string;
  html: string;
  kind: string;
};

function getEmailConfig() {
  return {
    apiKey: process.env.RESEND_API_KEY,
    from: process.env.EMAIL_FROM ?? "Kinetic Editorial <hello@kinetic.local>",
  };
}

async function sendWithResend(input: EmailInput) {
  const { apiKey, from } = getEmailConfig();

  if (!apiKey) {
    return null;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [input.to],
      subject: input.subject,
      html: input.html,
    }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Email provider rejected the request");
  }

  const data = (await response.json()) as { id?: string };
  return data.id ?? null;
}

export async function sendTransactionalEmail(input: EmailInput) {
  try {
    const externalId = await sendWithResend(input);
    return recordEmailDelivery({
      recipient: input.to,
      kind: input.kind,
      subject: input.subject,
      provider: externalId ? "resend" : "local-preview",
      status: externalId ? "sent" : "logged",
      payload: {
        html: input.html,
        externalId,
      },
    });
  } catch (error) {
    await recordEmailDelivery({
      recipient: input.to,
      kind: input.kind,
      subject: input.subject,
      provider: "resend",
      status: "failed",
      payload: {
        error: error instanceof Error ? error.message : "Unknown email error",
      },
    });

    throw error;
  }
}

export async function sendWelcomeEmail(user: AuthUser) {
  return sendTransactionalEmail({
    to: user.email,
    kind: "welcome",
    subject: "Welcome to Kinetic Editorial",
    html: `
      <div style="font-family:Inter,Arial,sans-serif;padding:24px;background:#111;color:#f5f1ff">
        <h1 style="margin:0 0 16px;font-size:28px;letter-spacing:-0.04em">Welcome to Kinetic, ${user.name}.</h1>
        <p style="margin:0;line-height:1.7;color:#d1c8f9">
          Your account is ready. You can now save your orders, keep a persistent cart, and use the try-on studio with a stored profile.
        </p>
      </div>
    `,
  });
}

export async function sendOrderConfirmationEmail(order: Order) {
  const lines = order.summary.items
    .map(
      (item) => `
        <tr>
          <td style="padding:8px 0;color:#f5f1ff">${item.product.name}</td>
          <td style="padding:8px 0;color:#bfb6df">${item.quantity} x ${item.size}</td>
          <td style="padding:8px 0;color:#f5f1ff;text-align:right">$${item.lineTotal.toFixed(2)}</td>
        </tr>
      `,
    )
    .join("");

  return sendTransactionalEmail({
    to: order.customer.email,
    kind: "order-confirmation",
    subject: `Order ${order.id} confirmed`,
    html: `
      <div style="font-family:Inter,Arial,sans-serif;padding:24px;background:#111;color:#f5f1ff">
        <h1 style="margin:0 0 16px;font-size:28px;letter-spacing:-0.04em">Your Kinetic order is confirmed.</h1>
        <p style="margin:0 0 20px;line-height:1.7;color:#d1c8f9">
          Order <strong>${order.id}</strong> is now in our system with ${order.summary.itemCount} item(s).
        </p>
        <table style="width:100%;border-collapse:collapse">${lines}</table>
        <div style="margin-top:20px;padding-top:16px;border-top:1px solid #2a2a2a;color:#d1c8f9">
          Total: <strong style="color:#f5f1ff">$${order.summary.total.toFixed(2)}</strong>
        </div>
      </div>
    `,
  });
}
