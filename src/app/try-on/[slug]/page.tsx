import { notFound } from "next/navigation";
import { TryOnStudio } from "@/components/try-on-studio";
import { getProduct } from "@/lib/catalog";
import { generateTryOn } from "@/lib/try-on";

export default async function TryOnPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);

  if (!product) {
    notFound();
  }

  const initialResult = generateTryOn(product, {
    heightCm: 172,
    chestCm: 96,
    waistCm: 80,
    fitPreference: "true-to-size",
  });

  return <TryOnStudio initialResult={initialResult} product={product} />;
}
