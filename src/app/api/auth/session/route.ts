import { NextResponse } from "next/server";
import {
  authenticateCustomer,
  clearAuthSessionCookie,
  getCurrentUser,
  getRequestSession,
  setAuthSessionCookie,
} from "@/lib/auth";
import { parseLoginInput } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return NextResponse.json({ user });
}

export async function POST(request: Request) {
  try {
    const session = authenticateCustomer(parseLoginInput(await request.json()));
    const response = NextResponse.json({ user: session.user });
    await setAuthSessionCookie(response, session);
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

  if (session) {
    await clearAuthSessionCookie(response);
  }

  return response;
}
