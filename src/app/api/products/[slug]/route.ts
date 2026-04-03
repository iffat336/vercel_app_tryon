import { NextResponse } from "next/server";
import { getProduct, getRelatedProducts } from "@/lib/catalog";
import { getInventoryRecord } from "@/lib/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const product = getProduct(slug);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const inventory = await getInventoryRecord(slug);

  return NextResponse.json({
    ...product,
    relatedProducts: getRelatedProducts(product.related),
    inventory,
  });
}
