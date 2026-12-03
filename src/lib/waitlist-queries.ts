import { desc } from "drizzle-orm";
import { db } from "@/db";
import { waitlistEntries } from "@/db/schema";

export async function listWaitlistEntries() {
  return db
    .select({
      id: waitlistEntries.id,
      name: waitlistEntries.name,
      email: waitlistEntries.email,
      phone: waitlistEntries.phone,
      sector: waitlistEntries.sector,
      referredBy: waitlistEntries.referredBy,
      createdAt: waitlistEntries.createdAt,
    })
    .from(waitlistEntries)
    .orderBy(desc(waitlistEntries.createdAt));
}
