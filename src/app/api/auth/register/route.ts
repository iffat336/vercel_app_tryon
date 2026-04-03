import { NextResponse } from "next/server";
import { registerCustomer, setAuthSessionCookie } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/notifications";
import { parseRegisterInput } from "@/lib/validators";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = registerCustomer(parseRegisterInput(await request.json()));
    const response = NextResponse.json({ user: session.user }, { status: 201 });
    await setAuthSessionCookie(response, session);
    await sendWelcomeEmail(session.user);
    return response;
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create account" },
      { status: 400 },
    );
  }
}
