import { NextResponse } from "next/server";
import {
  createAdminSession,
  clearAdminSessionCookie,
  setAdminSessionCookie,
} from "@/lib/admin-auth";
import { getRequestSession } from "@/lib/auth";
import { parseAdminLoginInput } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = parseAdminLoginInput(await request.json());
    const session = createAdminSession(body);

    const response = NextResponse.json({ ok: true });
    await setAdminSessionCookie(response, session);
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to sign in" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  const response = NextResponse.json({ ok: true });
  const session = getRequestSession(request);

  if (session?.user.role === "admin") {
    await clearAdminSessionCookie(response);
  }

  return response;
}
