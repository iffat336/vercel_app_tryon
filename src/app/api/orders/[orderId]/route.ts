import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/auth";
import { getOrderForViewer, updateOrderStatus } from "@/lib/store";
import { parseOrderStatus } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const session = getRequestSession(request);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderId } = await context.params;
  const order = await getOrderForViewer(orderId, {
    userId: session.user.id,
    isAdmin: session.user.role === "admin",
  });

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json(order);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const session = getRequestSession(request);

  if (session?.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { orderId } = await context.params;
    const body = await request.json();
    const order = await updateOrderStatus(orderId, parseOrderStatus(body.status));

    return NextResponse.json(order);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update order" },
      { status: 400 },
    );
  }
}
