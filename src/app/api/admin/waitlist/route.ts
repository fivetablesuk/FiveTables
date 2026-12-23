import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members, passwordResetTokens, waitlistEntries } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import { sendMemberInviteEmail } from "@/lib/member-emails";
import { tableFromSector } from "@/lib/member-tables";
import { hashPassword } from "@/lib/password";
import { listWaitlistEntries } from "@/lib/waitlist-queries";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const entries = await listWaitlistEntries();
  return NextResponse.json(
    { entries },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { id?: string };
  try {
    body = (await request.json()) as { id?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Waitlist id is required." }, { status: 400 });
  }

  const [entry] = await db
    .select()
    .from(waitlistEntries)
    .where(eq(waitlistEntries.id, body.id))
    .limit(1);

  if (!entry) {
    return NextResponse.json({ error: "Waitlist entry not found." }, { status: 404 });
  }

  const email = entry.email.trim().toLowerCase();
  const [existing] = await db
    .select({ id: members.id, status: members.status })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (existing?.status === "approved") {
    return NextResponse.json(
      { error: "This person already has an approved member account." },
      { status: 409 },
    );
  }

  const table = tableFromSector(entry.sector);
  let memberId = existing?.id;

  if (existing) {
    await db
      .update(members)
      .set({
        name: entry.name,
        status: "approved",
        approvedAt: new Date(),
        sector: entry.sector,
        tableRoman: table.table,
        tableName: table.tableName,
        city: "London",
        profileComplete: false,
      })
      .where(eq(members.id, existing.id));
  } else {
    const [created] = await db
      .insert(members)
      .values({
        email,
        name: entry.name,
        passwordHash: hashPassword(randomBytes(24).toString("hex")),
        role: "member",
        status: "approved",
        sector: entry.sector,
        tableRoman: table.table,
        tableName: table.tableName,
        city: "London",
        approvedAt: new Date(),
        profileComplete: false,
      })
      .returning({ id: members.id });
    memberId = created?.id;
  }

  if (!memberId) {
    return NextResponse.json({ error: "Unable to create member." }, { status: 500 });
  }

  const token = randomBytes(32).toString("hex");
  await db.insert(passwordResetTokens).values({
    memberId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
  });

  try {
    await sendMemberInviteEmail({
      name: entry.name,
      email,
      tableName: table.tableName,
      token,
    });
  } catch (error) {
    console.error("invite email failed", error);
    return NextResponse.json(
      { error: "Member created, but invite email failed to send." },
      { status: 502 },
    );
  }

  const entries = await listWaitlistEntries();
  return NextResponse.json({ ok: true, entries });
}
