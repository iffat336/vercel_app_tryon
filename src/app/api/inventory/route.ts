import { NextResponse } from "next/server";
import { productsBySlug } from "@/data/catalog";
import { isAdminRequestAuthenticated } from "@/lib/admin-auth";
import { getInventoryRecords } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!isAdminRequestAuthenticated(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const inventory = await getInventoryRecords();
  return NextResponse.json({
    items: inventory.map((record) => ({
      ...record,
      productName: productsBySlug[record.productSlug]?.name ?? record.productSlug,
      category: productsBySlug[record.productSlug]?.category ?? "apparel",
    })),
    total: inventory.length,
  });
}
