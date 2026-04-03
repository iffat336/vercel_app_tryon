import { NextResponse } from "next/server";
import { addNewsletterSignup, getNewsletterSignups } from "@/lib/store";
import { parseLimit, parseNewsletterEmail } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await addNewsletterSignup(parseNewsletterEmail(body));
    return NextResponse.json({ ok: true, ...result }, { status: result.created ? 201 : 200 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to subscribe" },
      { status: 400 },
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseLimit(searchParams.get("limit"), 10);
    const signups = await getNewsletterSignups(limit);

    return NextResponse.json({
      total: (await getNewsletterSignups()).length,
      items: signups,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to fetch newsletter signups" },
      { status: 400 },
    );
  }
}
