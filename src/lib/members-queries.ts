import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { discussions, members, savedExperiences } from "@/db/schema";

export async function listApprovedDirectory() {
  const rows = await db
    .select({
      id: members.id,
      name: members.name,
      profession: members.profession,
      city: members.city,
      tableRoman: members.tableRoman,
      tableName: members.tableName,
      sector: members.sector,
    })
    .from(members)
    .where(and(eq(members.status, "approved"), ne(members.role, "admin")))
    .orderBy(members.name);

  return rows.map((row) => {
    const parts = row.name.trim().split(/\s+/).filter(Boolean);
    const initials =
      parts.length >= 2
        ? `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase()
        : (parts[0]?.slice(0, 2).toUpperCase() ?? "FT");

    return {
      id: row.id,
      name: row.name,
      initials,
      role: row.profession || row.tableName,
      table: row.tableRoman,
      sector: row.tableName,
      city: row.city || "London",
    };
  });
}

export async function listDiscussions() {
  return db
    .select({
      id: discussions.id,
      authorId: discussions.authorId,
      author: discussions.authorName,
      table: discussions.tableRoman,
      title: discussions.title,
      body: discussions.body,
      replies: discussions.repliesCount,
      createdAt: discussions.createdAt,
    })
    .from(discussions)
    .orderBy(desc(discussions.createdAt));
}

export async function listSavedExperienceSlugs(memberId: string) {
  const rows = await db
    .select({ slug: savedExperiences.experienceSlug })
    .from(savedExperiences)
    .where(eq(savedExperiences.memberId, memberId));
  return rows.map((row) => row.slug);
}
