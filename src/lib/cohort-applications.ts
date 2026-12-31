import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import {
  cohortApplications,
  waitlistEntries,
  type CohortApplication,
} from "@/db/schema";

export type ApplicationStatus =
  | "invited"
  | "submitted"
  | "approved"
  | "declined";

export function hashApplicationToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createApplicationToken() {
  return randomBytes(32).toString("hex");
}

export async function getApplicationByToken(token: string) {
  const tokenHash = hashApplicationToken(token);
  const [row] = await db
    .select()
    .from(cohortApplications)
    .where(eq(cohortApplications.tokenHash, tokenHash))
    .limit(1);
  return row ?? null;
}

export async function getApplicationByWaitlistId(waitlistId: string) {
  const [row] = await db
    .select()
    .from(cohortApplications)
    .where(eq(cohortApplications.waitlistId, waitlistId))
    .limit(1);
  return row ?? null;
}

export function isApplicationTokenValid(application: CohortApplication) {
  return application.tokenExpiresAt.getTime() > Date.now();
}

export async function upsertApplicationInvite(waitlistId: string) {
  const [entry] = await db
    .select()
    .from(waitlistEntries)
    .where(eq(waitlistEntries.id, waitlistId))
    .limit(1);

  if (!entry) return null;

  const token = createApplicationToken();
  const tokenHash = hashApplicationToken(token);
  const tokenExpiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  const existing = await getApplicationByWaitlistId(waitlistId);

  if (existing) {
    if (existing.status === "approved") {
      return { entry, application: existing, token: null as string | null };
    }
    const [updated] = await db
      .update(cohortApplications)
      .set({
        email: entry.email.trim().toLowerCase(),
        name: entry.name,
        phone: entry.phone,
        sector: entry.sector,
        referredBy: entry.referredBy,
        tokenHash,
        tokenExpiresAt,
        status: existing.status === "submitted" ? "submitted" : "invited",
        invitedAt: new Date(),
      })
      .where(eq(cohortApplications.id, existing.id))
      .returning();
    return { entry, application: updated ?? existing, token };
  }

  const [created] = await db
    .insert(cohortApplications)
    .values({
      waitlistId: entry.id,
      email: entry.email.trim().toLowerCase(),
      name: entry.name,
      phone: entry.phone,
      sector: entry.sector,
      referredBy: entry.referredBy,
      tokenHash,
      tokenExpiresAt,
      status: "invited",
    })
    .returning();

  return { entry, application: created, token };
}
