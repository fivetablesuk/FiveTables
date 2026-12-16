import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { members, membershipRequests } from "@/db/schema";
import { MEMBERSHIP_TIERS } from "@/lib/membership-tiers";

export type MembershipRequestRow = {
  id: string;
  memberId: string;
  memberName: string;
  memberEmail: string;
  tier: string;
  tierLabel: string;
  status: string;
  createdAt: Date;
  reviewedAt: Date | null;
};

export async function listMembershipRequests(): Promise<MembershipRequestRow[]> {
  const rows = await db
    .select({
      id: membershipRequests.id,
      memberId: membershipRequests.memberId,
      tier: membershipRequests.tier,
      status: membershipRequests.status,
      createdAt: membershipRequests.createdAt,
      reviewedAt: membershipRequests.reviewedAt,
      memberName: members.name,
      memberEmail: members.email,
    })
    .from(membershipRequests)
    .innerJoin(members, eq(membershipRequests.memberId, members.id))
    .orderBy(desc(membershipRequests.createdAt));

  return rows.map((row) => ({
    id: row.id,
    memberId: row.memberId,
    memberName: row.memberName,
    memberEmail: row.memberEmail,
    tier: row.tier,
    tierLabel:
      MEMBERSHIP_TIERS.find((tier) => tier.id === row.tier)?.name ?? row.tier,
    status: row.status,
    createdAt: row.createdAt,
    reviewedAt: row.reviewedAt,
  }));
}
