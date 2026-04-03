import { NextResponse } from "next/server";
import { addCartItem, attachCartCookie, getRequestStoreContext } from "@/lib/store";
import { parseCartItemInput } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const context = getRequestStoreContext(request);
    const summary = await addCartItem(parseCartItemInput(body), context);
    const response = NextResponse.json(summary, { status: 201 });
    return attachCartCookie(response, context);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to add item" },
      { status: 400 },
    );
  }
}
