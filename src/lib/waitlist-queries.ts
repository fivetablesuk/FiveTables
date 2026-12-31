import { desc } from "drizzle-orm";
import { db } from "@/db";
import { cohortApplications, members, waitlistEntries } from "@/db/schema";

function formatExperiences(value: string | null) {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed.join(", ") : value;
  } catch {
    return value;
  }
}

export async function listWaitlistEntries() {
  const [entries, accounts, applications] = await Promise.all([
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
    db.select().from(cohortApplications),
  ]);

  const byEmail = new Map(
    accounts.map((account) => [account.email.toLowerCase(), account]),
  );
  const byWaitlist = new Map(
    applications.map((application) => [application.waitlistId, application]),
  );

  return entries.map((entry) => {
    const account = byEmail.get(entry.email.toLowerCase());
    const application = byWaitlist.get(entry.id);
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
      applicationStatus: (application?.status ?? "none") as
        | "none"
        | "invited"
        | "submitted"
        | "approved"
        | "declined",
      application: application
        ? {
            profession: application.profession,
            organisation: application.organisation,
            city: application.city,
            linkedin: application.linkedin,
            achievement: application.achievement,
            trajectory: application.trajectory,
            contribution: application.contribution,
            characterStatement: application.characterStatement,
            callAvailability: application.callAvailability,
            nearLondon: application.nearLondon,
            jobTitle: application.jobTitle,
            professionalLevel: application.professionalLevel,
            professionalLevelOther: application.professionalLevelOther,
            professionalExperience: application.professionalExperience,
            hearAbout: application.hearAbout,
            referredBy: application.referredBy,
            referrerRelationship: application.referrerRelationship,
            experiences: formatExperiences(application.experiences),
            socialSetting: application.socialSetting,
            submittedAt: application.submittedAt,
          }
        : null,
    };
  });
}
