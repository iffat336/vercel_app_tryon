import { NextResponse } from "next/server";
import { attachCartCookie, getRequestStoreContext, removeCartItem, updateCartItem } from "@/lib/store";
import { parseCartQuantityUpdate } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ itemId: string }> },
) {
  try {
    const { itemId } = await context.params;
    const body = await request.json();
    const quantity = parseCartQuantityUpdate(body);
    const viewer = getRequestStoreContext(request);
    const response = NextResponse.json(await updateCartItem(itemId, quantity, viewer));
    return attachCartCookie(response, viewer);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update cart item" },
      { status: 400 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ itemId: string }> },
) {
  try {
    const { itemId } = await context.params;
    const viewer = getRequestStoreContext(request);
    const response = NextResponse.json(await removeCartItem(itemId, viewer));
    return attachCartCookie(response, viewer);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to remove cart item" },
      { status: 400 },
    );
  }
}
