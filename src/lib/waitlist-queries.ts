import { desc } from "drizzle-orm";
import { db } from "@/db";
import { members, waitlistEntries } from "@/db/schema";

export async function listWaitlistEntries() {
  const [entries, accounts] = await Promise.all([
    db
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
      .orderBy(desc(waitlistEntries.createdAt)),
    db
      .select({
        id: members.id,
        email: members.email,
        status: members.status,
      })
      .from(members),
  ]);

  const byEmail = new Map(
    accounts.map((account) => [account.email.toLowerCase(), account]),
  );

  return entries.map((entry) => {
    const account = byEmail.get(entry.email.toLowerCase());
    return {
      id: entry.id,
      name: entry.name,
      email: entry.email,
      phone: entry.phone,
      sector: entry.sector,
      referredBy: entry.referredBy,
      createdAt: entry.createdAt,
      memberId: account?.id ?? null,
      accountStatus: account
        ? (account.status as "approved" | "pending" | "suspended")
        : ("none" as const),
    };
  });
}
