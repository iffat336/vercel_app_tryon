import { NextResponse } from "next/server";
import { getAllProducts, getCatalogCategories, getCatalogCollections, queryProducts, serializeProductList } from "@/lib/catalog";
import { parseLimit } from "@/lib/validators";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  try {
    const category = searchParams.get("category") ?? undefined;
    const collection = searchParams.get("collection") ?? undefined;
    const search = searchParams.get("search") ?? undefined;
    const limit = parseLimit(searchParams.get("limit"), getAllProducts().length);
    const includeMeta = searchParams.get("include") === "meta";
    const items = queryProducts({ category, collection, search, limit });

    if (includeMeta) {
      return NextResponse.json({
        items,
        total: items.length,
        categories: getCatalogCategories(),
        collections: getCatalogCollections(),
        preview: serializeProductList(items),
      });
    }

    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch products" },
      { status: 400 },
    );
  }
}
