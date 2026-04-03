import { NextResponse } from "next/server";
import { getProduct } from "@/lib/catalog";
import { generateAiTryOnPreview } from "@/lib/try-on-ai";
import { generateTryOnForSlug } from "@/lib/try-on";
import { parsePhotoDataUrl, parseTryOnInput } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = parseTryOnInput(body);
    const photoDataUrl = parsePhotoDataUrl((body as Record<string, unknown>).photoDataUrl);
    const result = generateTryOnForSlug(input.productSlug, input.profile, Boolean(photoDataUrl));
    const product = getProduct(input.productSlug);

    if (!product || !photoDataUrl) {
      return NextResponse.json(result);
    }

    try {
      const aiPreview = await generateAiTryOnPreview({
        photoDataUrl,
        product,
        profile: result.profile,
      });

      return NextResponse.json({
        ...result,
        aiPreview,
      });
    } catch {
      return NextResponse.json(result);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to generate try-on preview" },
      { status: 400 },
    );
  }
}
