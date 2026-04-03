import { NextResponse } from "next/server";
import { productsBySlug } from "@/data/catalog";
import { isAdminRequestAuthenticated } from "@/lib/admin-auth";
import { getInventoryRecord, updateInventoryRecord } from "@/lib/store";
import { parseInventoryStock } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ productSlug: string }> },
) {
  if (!isAdminRequestAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productSlug } = await context.params;
  const record = await getInventoryRecord(productSlug);

  if (!record) {
    return NextResponse.json({ error: "Inventory record not found" }, { status: 404 });
  }

  return NextResponse.json({
    ...record,
    productName: productsBySlug[productSlug]?.name ?? productSlug,
    category: productsBySlug[productSlug]?.category ?? "apparel",
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ productSlug: string }> },
) {
  if (!isAdminRequestAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { productSlug } = await context.params;
    const body = await request.json();
    const record = await updateInventoryRecord(productSlug, parseInventoryStock(body.stock));

    return NextResponse.json({
      ...record,
      productName: productsBySlug[productSlug]?.name ?? productSlug,
      category: productsBySlug[productSlug]?.category ?? "apparel",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update inventory" },
      { status: 400 },
    );
  }
}
