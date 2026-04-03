import { products, productsBySlug } from "@/data/catalog";
import type { Product, ProductCategory } from "@/types/store";

export function getAllProducts() {
  return products;
}

export function getProduct(slug: string) {
  return productsBySlug[slug];
}

export function getProductsByCategory(category?: string) {
  if (!category || category === "all") {
    return products;
  }

  return products.filter((product) => product.category === category);
}

export function getRelatedProducts(slugs: string[]) {
  return slugs.map((slug) => productsBySlug[slug]).filter(Boolean);
}

export function queryProducts(filters: {
  category?: string;
  collection?: string;
  search?: string;
  limit?: number;
}) {
  const normalizedCategory = filters.category?.trim().toLowerCase();
  const normalizedCollection = filters.collection?.trim().toLowerCase();
  const normalizedSearch = filters.search?.trim().toLowerCase();

  let items = products.filter((product) => {
    if (normalizedCategory && normalizedCategory !== "all") {
      if (product.category !== (normalizedCategory as ProductCategory)) {
        return false;
      }
    }

    if (normalizedCollection) {
      if (product.collection.toLowerCase() !== normalizedCollection) {
        return false;
      }
    }

    if (normalizedSearch) {
      const haystack = [
        product.name,
        product.shortName,
        product.collection,
        product.eyebrow,
        product.color,
        product.description,
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(normalizedSearch)) {
        return false;
      }
    }

    return true;
  });

  if (filters.limit && filters.limit > 0) {
    items = items.slice(0, filters.limit);
  }

  return items;
}

export function getCatalogCollections() {
  return [...new Set(products.map((product) => product.collection))];
}

export function getCatalogCategories() {
  return [...new Set(products.map((product) => product.category))];
}

export function serializeProductList(items: Product[]) {
  return items.map((product) => ({
    slug: product.slug,
    name: product.name,
    shortName: product.shortName,
    category: product.category,
    collection: product.collection,
    price: product.price,
    color: product.color,
    image: product.images[0],
    badge: product.badge,
    eyebrow: product.eyebrow,
  }));
}
