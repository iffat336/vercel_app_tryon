import type { AiTryOnPreview, BodyProfile, Product } from "@/types/store";

function isEnabled() {
  return Boolean(process.env.OPENAI_API_KEY);
}

async function remoteImageToDataUrl(imageUrl: string) {
  const response = await fetch(imageUrl);

  if (!response.ok) {
    throw new Error("Unable to fetch garment image");
  }

  const contentType = response.headers.get("content-type") ?? "image/jpeg";
  const buffer = Buffer.from(await response.arrayBuffer());
  return `data:${contentType};base64,${buffer.toString("base64")}`;
}

function buildPrompt(product: Product, profile: Required<BodyProfile>) {
  return [
    "Create a premium ecommerce virtual try-on preview.",
    "Preserve the uploaded person's identity, pose, camera framing, and background.",
    `Replace the outfit with the referenced product: ${product.name} in ${product.color}.`,
    "Keep the result photorealistic and suitable for a fashion product page.",
    `Body profile guidance: ${profile.heightCm}cm height, ${profile.chestCm}cm chest, ${profile.waistCm}cm waist, ${profile.fitPreference} fit preference.`,
    "Do not add text, extra accessories, or change the model's body shape unnaturally.",
  ].join(" ");
}

export async function generateAiTryOnPreview(input: {
  photoDataUrl?: string;
  product: Product;
  profile: Required<BodyProfile>;
}): Promise<AiTryOnPreview | undefined> {
  if (!input.photoDataUrl || !isEnabled()) {
    return undefined;
  }

  const garmentReference = await remoteImageToDataUrl(input.product.images[0].src);
  const prompt = buildPrompt(input.product, input.profile);
  const response = await fetch("https://api.openai.com/v1/images/edits", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1",
      image: [input.photoDataUrl, garmentReference],
      size: "1024x1024",
      quality: "high",
      prompt,
    }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  const data = (await response.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>;
  };
  const image = data.data?.[0];

  if (!image) {
    return undefined;
  }

  return {
    provider: "openai",
    imageUrl: image.b64_json ? `data:image/png;base64,${image.b64_json}` : (image.url ?? ""),
    note: "AI try-on is generated from the uploaded photo plus the product reference image.",
    prompt,
  };
}
