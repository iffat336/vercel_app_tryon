import { NextResponse } from "next/server";
import { getRequestSession } from "@/lib/auth";
import { listOrders } from "@/lib/store";
import { parseLimit } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const session = getRequestSession(request);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email") ?? undefined;
    const limit = parseLimit(searchParams.get("limit"), 20);
    const orders = await listOrders({
      email,
      limit,
      userId: session.user.id,
      admin: session.user.role === "admin",
    });

    return NextResponse.json({
      items: orders,
      total: orders.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch orders" },
      { status: 400 },
    );
  }
}
