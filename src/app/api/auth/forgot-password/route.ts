import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members, passwordResetTokens } from "@/db/schema";
import { sendPasswordResetEmail } from "@/lib/member-emails";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function POST(request: Request) {
  let body: { email?: string };
  try {
    body = (await request.json()) as { email?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = body.email?.trim().toLowerCase() ?? "";
  const generic = {
    ok: true,
    message:
      "If an account exists for that email, a reset link has been sent.",
  };

  if (!email) {
    return NextResponse.json(generic);
  }

  const [member] = await db
    .select()
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (!member) {
    return NextResponse.json(generic);
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await db.insert(passwordResetTokens).values({
    memberId: member.id,
    tokenHash: hashToken(token),
    expiresAt,
  });

  try {
    await sendPasswordResetEmail({
      name: member.name,
      email: member.email,
      token,
    });
  } catch (error) {
    console.error("password reset email failed", error);
    return NextResponse.json(
      { error: "Unable to send reset email right now." },
      { status: 500 },
    );
  }

  return NextResponse.json(generic);
}
