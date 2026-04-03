import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getCustomerProfile, updateCustomerProfile } from "@/lib/store";
import { parseProfileUpdate } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await getCustomerProfile(user.id));
}

export async function PUT(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const profile = await updateCustomerProfile(user.id, parseProfileUpdate(await request.json()));
    return NextResponse.json(profile);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update profile" },
      { status: 400 },
    );
  }
}
