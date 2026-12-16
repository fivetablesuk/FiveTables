import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { membershipRequests } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import { listMembershipRequests } from "@/lib/membership-requests";

export async function GET() {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const requests = await listMembershipRequests();
  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { id?: string; action?: "approve" | "reject" };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const id = body.id?.trim() ?? "";
  if (!id || !body.action || !["approve", "reject"].includes(body.action)) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const [existing] = await db
    .select()
    .from(membershipRequests)
    .where(eq(membershipRequests.id, id))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "Request not found." }, { status: 404 });
  }

  if (existing.status !== "pending") {
    return NextResponse.json(
      { error: "This request has already been reviewed." },
      { status: 400 },
    );
  }

  await db
    .update(membershipRequests)
    .set({
      status: body.action === "approve" ? "approved" : "rejected",
      reviewedAt: new Date(),
    })
    .where(eq(membershipRequests.id, id));

  const requests = await listMembershipRequests();
  return NextResponse.json({
    ok: true,
    message:
      body.action === "approve"
        ? "Tier request approved. Arrange payment with the member to activate."
        : "Tier request rejected.",
    requests,
  });
}
