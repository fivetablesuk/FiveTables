import { desc, ne } from "drizzle-orm";
import { db } from "@/db";
import { members } from "@/db/schema";

export async function listAllMembers() {
  return db
    .select({
      id: members.id,
      name: members.name,
      email: members.email,
      profession: members.profession,
      city: members.city,
      role: members.role,
      status: members.status,
      sector: members.sector,
      tableRoman: members.tableRoman,
      tableName: members.tableName,
      createdAt: members.createdAt,
      approvedAt: members.approvedAt,
    })
    .from(members)
    .where(ne(members.role, "admin"))
    .orderBy(desc(members.createdAt));
}

export async function listMembersExcept(memberId: string) {
  return db
    .select({
      id: members.id,
      name: members.name,
      email: members.email,
      profession: members.profession,
      city: members.city,
      role: members.role,
      status: members.status,
      sector: members.sector,
      tableRoman: members.tableRoman,
      tableName: members.tableName,
      createdAt: members.createdAt,
      approvedAt: members.approvedAt,
    })
    .from(members)
    .where(ne(members.id, memberId))
    .orderBy(desc(members.createdAt));
}
