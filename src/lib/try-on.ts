import { getProduct } from "@/lib/catalog";
import type {
  BodyProfile,
  FitPreference,
  GarmentZone,
  PhotoTryOnOverlay,
  Product,
  TryOnRecommendation,
  TryOnResponse,
} from "@/types/store";

const alphaSizeTargets = {
  XS: { chest: 84, waist: 66 },
  S: { chest: 92, waist: 74 },
  M: { chest: 100, waist: 82 },
  L: { chest: 108, waist: 90 },
  XL: { chest: 116, waist: 98 },
};

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(Math.max(value, minimum), maximum);
}

function resolveWaist(profile: BodyProfile) {
  return profile.waistCm ?? Number((profile.chestCm * 0.82).toFixed(1));
}

function detectGarmentZone(product: Product): GarmentZone {
  const haystack = `${product.slug} ${product.name}`.toLowerCase();

  if (haystack.includes("set")) {
    return "set";
  }

  if (haystack.includes("bra")) {
    return "bra";
  }

  if (haystack.includes("leggings") || haystack.includes("tight")) {
    return "leggings";
  }

  if (haystack.includes("shorts")) {
    return "shorts";
  }

  if (haystack.includes("tank") || haystack.includes("windbreaker")) {
    return "top";
  }

  if (product.category === "footwear") {
    return "footwear";
  }

  if (haystack.includes("headband")) {
    return "headwear";
  }

  if (haystack.includes("socks")) {
    return "socks";
  }

  if (haystack.includes("bottle")) {
    return "handheld";
  }

  return product.category === "accessories" ? "accessory" : "top";
}

function getFootwearSize(product: Product, heightCm: number) {
  if (!product.sizes.length) {
    return "One Size";
  }

  if (heightCm < 160) return product.sizes[0] ?? "7";
  if (heightCm < 168) return product.sizes[1] ?? product.sizes[0] ?? "8";
  if (heightCm < 176) return product.sizes[2] ?? product.sizes[1] ?? "9";
  if (heightCm < 184) return product.sizes[3] ?? product.sizes[2] ?? "10";
  return product.sizes[4] ?? product.sizes.at(-1) ?? "11";
}

function getSizeIndex(product: Product, size: string) {
  return product.sizes.findIndex((candidate) => candidate === size);
}

function shiftSize(product: Product, current: string, direction: -1 | 1) {
  const index = getSizeIndex(product, current);

  if (index === -1) {
    return current;
  }

  return product.sizes[clamp(index + direction, 0, product.sizes.length - 1)] ?? current;
}

function getApparelSize(product: Product, chestCm: number, waistCm: number, fitPreference: FitPreference) {
  const availableAlphaSizes = product.sizes.filter((size) => size in alphaSizeTargets);

  if (!availableAlphaSizes.length) {
    return product.sizes[0] ?? "One Size";
  }

  const base = availableAlphaSizes
    .map((size) => {
      const target = alphaSizeTargets[size as keyof typeof alphaSizeTargets];
      const score = Math.abs(target.chest - chestCm) * 0.65 + Math.abs(target.waist - waistCm) * 0.35;
      return { size, score, chestTarget: target.chest };
    })
    .sort((left, right) => left.score - right.score)[0];

  let recommendedSize = base.size;

  if (fitPreference === "relaxed") {
    recommendedSize = shiftSize(product, recommendedSize, 1);
  }

  if (fitPreference === "tailored" && chestCm < base.chestTarget - 4) {
    recommendedSize = shiftSize(product, recommendedSize, -1);
  }

  return recommendedSize;
}

function getRecommendedSize(product: Product, profile: Required<BodyProfile>) {
  if (product.category === "footwear") {
    return getFootwearSize(product, profile.heightCm);
  }

  if (product.category === "accessories" || product.sizes.length === 1) {
    return product.sizes[0] ?? "One Size";
  }

  return getApparelSize(product, profile.chestCm, profile.waistCm, profile.fitPreference);
}

function getFitSummary(product: Product, recommendedSize: string, profile: Required<BodyProfile>) {
  if (product.category === "footwear") {
    return "Footwear fit is estimated from height only in this MVP. Use it as a visual guide, then confirm your usual shoe size.";
  }

  if (product.category === "accessories") {
    return "This product reads best as a visual styling accessory, so the preview focuses on placement and proportion rather than sizing precision.";
  }

  const target = alphaSizeTargets[recommendedSize as keyof typeof alphaSizeTargets];

  if (!target) {
    return "This piece is mapped as a one-size silhouette in the try-on preview.";
  }

  const chestDelta = profile.chestCm - target.chest;

  if (chestDelta > 5) {
    return `Recommended in ${recommendedSize} with a close technical fit. It should feel compressive and sculpted through the torso.`;
  }

  if (chestDelta < -5) {
    return `Recommended in ${recommendedSize} for a cleaner, slightly more relaxed line. The silhouette should feel refined instead of tight.`;
  }

  return `Recommended in ${recommendedSize} as a balanced true-to-size fit. It should read sharp, athletic, and close to the body without over-compressing.`;
}

function getStylingNote(product: Product, garmentZone: GarmentZone) {
  if (garmentZone === "set") {
    return "This product creates a full editorial silhouette on the avatar, so the preview emphasizes head-to-toe proportion and a unified line.";
  }

  if (garmentZone === "leggings" || garmentZone === "shorts") {
    return "The preview focuses on lower-body balance, waist definition, and how the piece lengthens the leg line.";
  }

  if (garmentZone === "bra" || garmentZone === "top") {
    return "The preview highlights shoulder width, torso taper, and how the piece frames the upper body.";
  }

  if (garmentZone === "footwear") {
    return "The try-on stages the shoe as a styling anchor, using your height to tune the overall stance and proportion.";
  }

  return `${product.shortName} is styled as a finishing piece in this preview, so the avatar shows placement and visual balance more than tailored fit.`;
}

function getSilhouette(profile: Required<BodyProfile>, garmentZone: GarmentZone) {
  const ratio = profile.chestCm / profile.waistCm;

  if (garmentZone === "set") {
    return ratio > 1.18
      ? "A sharp V-taper through the torso with a disciplined full-length line."
      : "A balanced athletic profile with a compact, editorial set proportion.";
  }

  if (garmentZone === "leggings" || garmentZone === "shorts") {
    return "A clean lower-body line that keeps the waist compact and the legs visually long.";
  }

  if (garmentZone === "bra" || garmentZone === "top") {
    return ratio > 1.15
      ? "A strong upper-body frame with crisp shoulder definition."
      : "A streamlined upper silhouette with a close, modern studio profile.";
  }

  if (garmentZone === "footwear") {
    return "A grounded stance with the footwear acting as the visual anchor of the look.";
  }

  return "A controlled athletic silhouette tuned for styling balance.";
}

function getConfidence(product: Product) {
  return product.category === "apparel" ? "high" : "medium";
}

function getPhotoOverlay(profile: Required<BodyProfile>, garmentZone: GarmentZone): PhotoTryOnOverlay {
  const baseScale = clamp(profile.chestCm / 98, 0.86, 1.18);
  const heightBias = clamp((profile.heightCm - 172) / 40, -0.12, 0.12);

  if (garmentZone === "footwear") {
    return {
      enabled: true,
      opacity: 0.82,
      scale: clamp(0.92 + heightBias * 0.25, 0.84, 1.08),
      offsetY: 132,
      widthScale: 0.72,
      note: "Photo try-on focuses on stance and visual balance at the feet.",
    };
  }

  if (garmentZone === "leggings" || garmentZone === "shorts") {
    return {
      enabled: true,
      opacity: 0.68,
      scale: clamp(0.98 + heightBias * 0.2, 0.9, 1.08),
      offsetY: 98,
      widthScale: 0.78,
      note: "Best results come from a straight-on standing photo where the waist and legs are visible.",
    };
  }

  if (garmentZone === "bra" || garmentZone === "top") {
    return {
      enabled: true,
      opacity: 0.72,
      scale: clamp(baseScale, 0.88, 1.18),
      offsetY: 22,
      widthScale: clamp(baseScale * 0.86, 0.82, 1.06),
      note: "Use a centered portrait or torso photo for the cleanest upper-body overlay.",
    };
  }

  if (garmentZone === "set") {
    return {
      enabled: true,
      opacity: 0.64,
      scale: clamp(baseScale, 0.88, 1.16),
      offsetY: 18,
      widthScale: clamp(baseScale * 0.84, 0.82, 1.02),
      note: "A full standing photo gives the strongest result for set-based previews.",
    };
  }

  return {
    enabled: true,
    opacity: 0.58,
    scale: clamp(baseScale * 0.86, 0.8, 1.02),
    offsetY: 34,
    widthScale: clamp(baseScale * 0.72, 0.72, 0.96),
    note: "Accessories are staged as visual styling overlays rather than exact garment transfers.",
  };
}

export function generateTryOn(product: Product, profile: BodyProfile, withPhoto = false): TryOnResponse {
  const normalizedProfile: Required<BodyProfile> = {
    ...profile,
    waistCm: resolveWaist(profile),
  };
  const recommendedSize = getRecommendedSize(product, normalizedProfile);
  const garmentZone = detectGarmentZone(product);

  const recommendation: TryOnRecommendation = {
    recommendedSize,
    confidence: getConfidence(product),
    fitSummary: getFitSummary(product, recommendedSize, normalizedProfile),
    stylingNote: getStylingNote(product, garmentZone),
    silhouette: getSilhouette(normalizedProfile, garmentZone),
    avatar: {
      garmentZone,
      accent: product.accent ?? "#9d85ff",
      heightScale: clamp(normalizedProfile.heightCm / 175, 0.84, 1.14),
      shoulderScale: clamp(normalizedProfile.chestCm / 98, 0.86, 1.2),
      waistScale: clamp(normalizedProfile.waistCm / 82, 0.84, 1.18),
      legScale: clamp(normalizedProfile.heightCm / 175, 0.9, 1.12),
    },
  };

  return {
    product: {
      slug: product.slug,
      name: product.name,
      shortName: product.shortName,
      color: product.color,
      price: product.price,
      image: product.images[0],
      sizes: product.sizes,
    },
    profile: normalizedProfile,
    recommendation,
    photoOverlay: withPhoto ? getPhotoOverlay(normalizedProfile, garmentZone) : undefined,
  };
}

export function generateTryOnForSlug(productSlug: string, profile: BodyProfile, withPhoto = false) {
  const product = getProduct(productSlug);

  if (!product) {
    throw new Error("Product not found");
  }

  return generateTryOn(product, profile, withPhoto);
}
