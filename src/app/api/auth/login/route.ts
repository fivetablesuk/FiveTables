import { NextResponse } from "next/server";
import {
  authenticateMember,
  createMemberSession,
  hasMemberCredentialsConfigured,
} from "@/lib/auth";

export async function POST(request: Request) {
  if (!hasMemberCredentialsConfigured()) {
    return NextResponse.json(
      {
        error:
          "Member login is not configured yet. Add MEMBER_EMAIL and MEMBER_PASSWORD to the environment.",
      },
      { status: 503 },
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = (await request.json()) as { email?: string; password?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = body.email?.trim() ?? "";
  const password = body.password ?? "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 },
    );
  }

  const session = authenticateMember(email, password);
  if (!session) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 },
    );
  }

  await createMemberSession(session);
  return NextResponse.json({ ok: true, session });
}
