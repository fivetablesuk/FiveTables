import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { getMemberSession, listPendingMembers } from "@/lib/auth";

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const pending = await listPendingMembers();
  return NextResponse.json({ pending });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { id?: string; action?: "approve" | "reject" };
  try {
    body = (await request.json()) as {
      id?: string;
      action?: "approve" | "reject";
    };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body.id || (body.action !== "approve" && body.action !== "reject")) {
    return NextResponse.json({ error: "Invalid approval action." }, { status: 400 });
  }

  if (body.action === "reject") {
    await db.delete(members).where(eq(members.id, body.id));
  } else {
    await db
      .update(members)
      .set({ status: "approved", approvedAt: new Date() })
      .where(eq(members.id, body.id));
  }

  const pending = await listPendingMembers();
  return NextResponse.json({ ok: true, pending });
}
