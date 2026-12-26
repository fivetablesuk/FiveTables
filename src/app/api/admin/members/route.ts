import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { listAllMembers } from "@/lib/admin-members";
import { getMemberSession } from "@/lib/auth";
import { sendMemberApprovedEmail } from "@/lib/member-emails";

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const all = await listAllMembers();
  return NextResponse.json({ members: all });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: {
    id?: string;
    action?: "approve" | "suspend" | "make_admin" | "make_member";
  };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (
    !body.id ||
    !body.action ||
    !["approve", "suspend", "make_admin", "make_member"].includes(body.action)
  ) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  if (body.id === session.id) {
    return NextResponse.json(
      { error: "You cannot change your own admin account this way." },
      { status: 400 },
    );
  }

  const [target] = await db
    .select()
    .from(members)
    .where(eq(members.id, body.id))
    .limit(1);

  if (!target) {
    return NextResponse.json({ error: "Member not found." }, { status: 404 });
  }

  if (target.role === "admin") {
    return NextResponse.json(
      { error: "Admin accounts cannot be changed this way." },
      { status: 400 },
    );
  }

  if (body.action === "approve") {
    await db
      .update(members)
      .set({
        status: "approved",
        approvedAt: new Date(),
        profileComplete: false,
      })
      .where(eq(members.id, body.id));
    try {
      await sendMemberApprovedEmail({
        name: target.name,
        email: target.email,
      });
    } catch (error) {
      console.error("approval email failed", error);
    }
  }

  if (body.action === "suspend") {
    await db
      .update(members)
      .set({ status: "suspended" })
      .where(eq(members.id, body.id));
  }

  if (body.action === "make_admin") {
    await db
      .update(members)
      .set({
        role: "admin",
        status: "approved",
        approvedAt: new Date(),
        profileComplete: true,
      })
      .where(eq(members.id, body.id));
  }

  if (body.action === "make_member") {
    await db
      .update(members)
      .set({ role: "member" })
      .where(eq(members.id, body.id));
  }

  const all = await listAllMembers();
  return NextResponse.json({ ok: true, members: all });
}
