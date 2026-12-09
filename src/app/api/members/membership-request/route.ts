import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { membershipRequests } from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import { MEMBERSHIP_TIERS } from "@/lib/membership-tiers";

export async function POST(request: Request) {
  const session = await getMemberSession();
  if (!session || session.status !== "approved") {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  let body: { tier?: string };
  try {
    body = (await request.json()) as { tier?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const tier = body.tier?.trim() ?? "";
  if (!MEMBERSHIP_TIERS.some((item) => item.id === tier)) {
    return NextResponse.json({ error: "Unknown membership tier." }, { status: 400 });
  }

  if (tier === "cohort") {
    return NextResponse.json(
      { error: "Cohort Member is already your starting tier." },
      { status: 400 },
    );
  }

  const [existing] = await db
    .select({ id: membershipRequests.id })
    .from(membershipRequests)
    .where(
      and(
        eq(membershipRequests.memberId, session.id),
        eq(membershipRequests.tier, tier),
        eq(membershipRequests.status, "pending"),
      ),
    )
    .limit(1);

  if (existing) {
    return NextResponse.json({
      ok: true,
      message: "You already have a pending request for this tier.",
    });
  }

  await db.insert(membershipRequests).values({
    memberId: session.id,
    tier,
    status: "pending",
  });

  return NextResponse.json({ ok: true });
}
