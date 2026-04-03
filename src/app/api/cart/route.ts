import { NextResponse } from "next/server";
import { attachCartCookie, clearCart, getCartSummary, getRequestStoreContext } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const context = getRequestStoreContext(request);
  const response = NextResponse.json(await getCartSummary(context));
  return attachCartCookie(response, context);
}

export async function DELETE(request: Request) {
  const context = getRequestStoreContext(request);
  const response = NextResponse.json(await clearCart(context));
  return attachCartCookie(response, context);
}
