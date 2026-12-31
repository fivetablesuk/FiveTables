import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { db } from "@/db";
import {
  cohortApplications,
  members,
  passwordResetTokens,
  waitlistEntries,
} from "@/db/schema";
import { getMemberSession } from "@/lib/auth";
import {
  getApplicationByWaitlistId,
  upsertApplicationInvite,
} from "@/lib/cohort-applications";
import {
  sendApplicationInviteEmail,
  sendMemberInviteEmail,
} from "@/lib/member-emails";
import { tableFromSector } from "@/lib/member-tables";
import { hashPassword } from "@/lib/password";
import { listWaitlistEntries } from "@/lib/waitlist-queries";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

async function sendApplication(waitlistId: string) {
  const invited = await upsertApplicationInvite(waitlistId);
  if (!invited?.entry) {
    return NextResponse.json({ error: "Waitlist entry not found." }, { status: 404 });
  }
  if (!invited.token) {
    return NextResponse.json(
      { error: "This person is already a Cohort Member." },
      { status: 409 },
    );
  }

  try {
    await sendApplicationInviteEmail({
      name: invited.entry.name,
      email: invited.entry.email.trim().toLowerCase(),
      token: invited.token,
    });
  } catch (error) {
    console.error("application invite email failed", error);
    return NextResponse.json(
      { error: "Application saved, but the email failed to send." },
      { status: 502 },
    );
  }

  const entries = await listWaitlistEntries();
  return NextResponse.json({ ok: true, entries });
}

async function admitCohort(waitlistId: string) {
  const [entry] = await db
    .select()
    .from(waitlistEntries)
    .where(eq(waitlistEntries.id, waitlistId))
    .limit(1);

  if (!entry) {
    return NextResponse.json({ error: "Waitlist entry not found." }, { status: 404 });
  }

  const application = await getApplicationByWaitlistId(waitlistId);
  if (!application || application.status !== "submitted") {
    return NextResponse.json(
      { error: "A submitted application and vetting call are required first." },
      { status: 400 },
    );
  }

  const email = entry.email.trim().toLowerCase();
  const [existing] = await db
    .select({ id: members.id, status: members.status })
    .from(members)
    .where(eq(members.email, email))
    .limit(1);

  if (existing?.status === "approved") {
    await db
      .update(cohortApplications)
      .set({ status: "approved", reviewedAt: new Date() })
      .where(eq(cohortApplications.id, application.id));
    const entries = await listWaitlistEntries();
    return NextResponse.json({ ok: true, entries });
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
        profession: application.profession,
        city: application.city || "London",
        phone: entry.phone,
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
        profession: application.profession,
        city: application.city || "London",
        phone: entry.phone,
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

  await db
    .update(cohortApplications)
    .set({ status: "approved", reviewedAt: new Date() })
    .where(eq(cohortApplications.id, application.id));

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
      { error: "Cohort Member created, but invite email failed to send." },
      { status: 502 },
    );
  }

  const entries = await listWaitlistEntries();
  return NextResponse.json({ ok: true, entries });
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

  let body: { id?: string; action?: "send_application" | "admit_cohort" };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (!body.id) {
    return NextResponse.json({ error: "Waitlist id is required." }, { status: 400 });
  }

  if (body.action === "admit_cohort") {
    return admitCohort(body.id);
  }

  return sendApplication(body.id);
}
